<<<<<<< HEAD
# Task Manager Advanced

This is the advanced backend that uses MySQL and JWT authentication.

Run:

```bash
cd task-manager-advanced
npm install
# copy .env.example → .env and set DB credentials and JWT_SECRET
npm start
```

Port: 4000

Quick tests (curl)

1) Register a user
```bash
curl -X POST http://localhost:4000/auth/register \
	-H "Content-Type: application/json" \
	-d '{"username":"alice","email":"alice@example.com","password":"pass123"}'
```

2) Login and get token
```bash
curl -X POST http://localhost:4000/auth/login \
	-H "Content-Type: application/json" \
	-d '{"email":"alice@example.com","password":"pass123"}'
# Response: {"token":"<TOKEN>"}
```

Password reset (simple)

1) Create reset code
```bash
curl -X POST http://localhost:4000/auth/forgot-password \
	-H "Content-Type: application/json" \
	-d '{"email":"alice@example.com"}'
```

2) Reset password
```bash
curl -X POST http://localhost:4000/auth/reset-password \
	-H "Content-Type: application/json" \
	-d '{"email":"alice@example.com","code":"abc123","newPassword":"newpass123"}'
```

Note: in this simple version, the reset code is returned in the response.

3) Create a task (replace <TOKEN>)
```bash
curl -X POST http://localhost:4000/tasks \
	-H "Content-Type: application/json" \
	-H "Authorization: Bearer <TOKEN>" \
	-d '{"title":"Buy milk","description":"2L","status":"To Do"}'
```

4) List your tasks
```bash
curl -H "Authorization: Bearer <TOKEN>" http://localhost:4000/tasks
```

5) Filter tasks by status
```bash
curl -H "Authorization: Bearer <TOKEN>" "http://localhost:4000/tasks?status=To%20Do"
```

6) Update a task
```bash
curl -X PUT http://localhost:4000/tasks/1 \
	-H "Content-Type: application/json" \
	-H "Authorization: Bearer <TOKEN>" \
	-d '{"status":"Completed"}'
```

7) Delete a task
```bash
curl -X DELETE http://localhost:4000/tasks/1 \
	-H "Authorization: Bearer <TOKEN>"
```

8) Admin: view all tasks (requires admin token)
```bash
curl -H "Authorization: Bearer <ADMIN_TOKEN>" http://localhost:4000/tasks/all
```

Quick verification checklist

- Start the server and ensure MySQL is running and `.env` is configured.
- `POST /auth/register` returns `201`.
- `POST /auth/login` returns a `token`.
- `POST /tasks` returns `201` and a `taskId`.
- `GET /tasks` returns your tasks array.
- `PUT /tasks/:id` updates only your task (or returns `404`).
- `DELETE /tasks/:id` deletes only your task (or returns `404`).
- Non-admin users get `403` for `/tasks/all`; admin can access it.

Note: replace `<TOKEN>`/`<ADMIN_TOKEN>` with the token string returned from the login call.
=======
# Task-Manager-V-1.1
>>>>>>> 158745982e66f51a829f6eae478fedb194129466
