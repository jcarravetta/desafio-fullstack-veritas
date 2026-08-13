package main

import (
	"encoding/json"
	"os"
	"sync"
)

type Store struct {
	mu     sync.RWMutex
	tasks  []Task
	nextID int
	file   string
}

func NewStore(file string) *Store {
	s := &Store{file: file, nextID: 1}
	s.load()
	return s
}

func (s *Store) load() {
	data, err := os.ReadFile(s.file)
	if err != nil {
		return
	}

	var tasks []Task
	if err := json.Unmarshal(data, &tasks); err != nil {
		return
	}

	s.tasks = tasks
	for _, task := range tasks {
		if task.ID >= s.nextID {
			s.nextID = task.ID + 1
		}
	}
}

func (s *Store) save() error {
	data, err := json.MarshalIndent(s.tasks, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(s.file, data, 0644)
}

func (s *Store) all() []Task {
	s.mu.RLock()
	defer s.mu.RUnlock()

	result := make([]Task, len(s.tasks))
	copy(result, s.tasks)
	return result
}

func (s *Store) create(input TaskInput) (Task, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	task := Task{
		ID:          s.nextID,
		Title:       input.Title,
		Description: input.Description,
		Status:      input.Status,
	}

	s.tasks = append(s.tasks, task)
	s.nextID++

	return task, s.save()
}

func (s *Store) update(id int, input TaskInput) (Task, bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for i := range s.tasks {
		if s.tasks[i].ID == id {
			s.tasks[i].Title = input.Title
			s.tasks[i].Description = input.Description
			s.tasks[i].Status = input.Status
			return s.tasks[i], true, s.save()
		}
	}

	return Task{}, false, nil
}

func (s *Store) delete(id int) (bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for i := range s.tasks {
		if s.tasks[i].ID == id {
			s.tasks = append(s.tasks[:i], s.tasks[i+1:]...)
			return true, s.save()
		}
	}

	return false, nil
}
