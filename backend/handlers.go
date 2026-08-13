package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

var validStatuses = map[string]bool{
	"todo":        true,
	"in_progress": true,
	"done":        true,
}

func validateInput(input TaskInput) string {
	input.Title = strings.TrimSpace(input.Title)

	if input.Title == "" {
		return "O título é obrigatório"
	}

	if input.Status == "" {
		input.Status = "todo"
	}

	if !validStatuses[input.Status] {
		return "Status inválido"
	}

	return ""
}

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func tasksHandler(store *Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			writeJSON(w, http.StatusOK, store.all())

		case http.MethodPost:
			var input TaskInput
			if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
				writeError(w, http.StatusBadRequest, "JSON inválido")
				return
			}

			input.Title = strings.TrimSpace(input.Title)
			if input.Status == "" {
				input.Status = "todo"
			}

			if msg := validateInput(input); msg != "" {
				writeError(w, http.StatusBadRequest, msg)
				return
			}

			task, err := store.create(input)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "Erro ao salvar tarefa")
				return
			}

			writeJSON(w, http.StatusCreated, task)

		default:
			w.Header().Set("Allow", "GET, POST")
			writeError(w, http.StatusMethodNotAllowed, "Método não permitido")
		}
	}
}

func taskHandler(store *Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		idText := strings.TrimPrefix(r.URL.Path, "/tasks/")
		id, err := strconv.Atoi(idText)
		if err != nil || id <= 0 {
			writeError(w, http.StatusBadRequest, "ID inválido")
			return
		}

		switch r.Method {
		case http.MethodPut:
			var input TaskInput
			if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
				writeError(w, http.StatusBadRequest, "JSON inválido")
				return
			}

			input.Title = strings.TrimSpace(input.Title)
			if msg := validateInput(input); msg != "" {
				writeError(w, http.StatusBadRequest, msg)
				return
			}

			task, found, err := store.update(id, input)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "Erro ao atualizar tarefa")
				return
			}
			if !found {
				writeError(w, http.StatusNotFound, "Tarefa não encontrada")
				return
			}

			writeJSON(w, http.StatusOK, task)

		case http.MethodDelete:
			found, err := store.delete(id)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "Erro ao excluir tarefa")
				return
			}
			if !found {
				writeError(w, http.StatusNotFound, "Tarefa não encontrada")
				return
			}

			w.WriteHeader(http.StatusNoContent)

		default:
			w.Header().Set("Allow", "PUT, DELETE")
			writeError(w, http.StatusMethodNotAllowed, "Método não permitido")
		}
	}
}
