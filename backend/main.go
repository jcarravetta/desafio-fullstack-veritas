package main

import (
	"log"
	"net/http"
)

func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func main() {
	store := NewStore("tasks.json")

	mux := http.NewServeMux()
	mux.Handle("/tasks", tasksHandler(store))
	mux.Handle("/tasks/", taskHandler(store))

	server := &http.Server{
		Addr:    ":8080",
		Handler: cors(mux),
	}

	log.Println("Backend rodando em http://localhost:8080")
	log.Println("API disponível em http://localhost:8080/tasks")

	log.Fatal(server.ListenAndServe())
}
