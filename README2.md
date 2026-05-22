# Serverless ToDo Application API

A comprehensive, production-ready Serverless CRUD API built with Node.js, AWS Lambda, API Gateway, and a Relational Database Service (RDS) MySQL engine[cite: 2]. This project is configured and deployed using the Serverless Framework CLI[cite: 2].

---

## 1. System Architecture

The application implements a decoupled, event-driven architecture that abstracts computing infrastructure while preserving relational consistency[cite: 2].


[ Client / Postman ]
│
▼ (HTTPS Request)
┌───────────────┐
│  API Gateway  │  <── Auth / Routing Layer
└───────┬───────┘
│
├──────────────────┬──────────────────┬──────────────────┐
▼                  ▼                  ▼                  ▼
┌─────────────────┐┌─────────────────┐┌─────────────────┐┌─────────────────┐
│   createTodo    ││    getTodos     ││     getTodo     ││   updateTodo    │ ...etc
│ (POST /todos)   ││  (GET /todos)   ││ (GET /todos/:id)││ (PUT /todos/:id)│
└────────┬────────┘└────────┬────────┘└────────┬────────┘└────────┬────────┘
│                  │                  │                  │
└──────────────────┼──────────────────┼──────────────────┘
▼ (VPC / Inbound Port 3306)
┌─────────────────┐
│   AWS RDS       │  <── Relational Engine (MySQL 8.0)
│  (Database)     │
└─────────────────┘

```

### Component Breakdown
* **API Gateway (REST API Engine)**: Acts as the ingress controller[cite: 2]. It exposes secure HTTPS endpoints, maps routes to target execution targets, handles URL path parameters (e.g., `{id}`), and formats payloads[cite: 2].
* **AWS Lambda (Compute Layer)**: Ephemeral execution environments running on Node.js runtimes[cite: 2]. Functions spin up instantly on demand, execute their specific transactional query blocks, and shut down automatically to save compute costs[cite: 2].
* **AWS RDS MySQL (Persistence Layer)**: A fully managed relational database instance providing ACID compliance[cite: 2]. It handles data isolation via schemas and relational constraints (`PRIMARY KEY`, `AUTO_INCREMENT`)[cite: 2].

---

## 2. Directory Structure


```

aws-node-http-api-project/
├── db/
│   └── schema.sql                # Relational table initialization schemas
├── .env                          # Local credentials & environment secrets (Git ignored)
├── handler.js                    # Core application code & Lambda controller entry points
├── package.json                  # Node.js manifest file (Dependencies & metadata)
├── package-lock.json             # Locked dependency tree for deterministic builds
└── serverless.yml                # Main Infrastructure-as-Code configuration template

```
[cite: 2]

---

## 3. Database Schema Design

Save the following code block inside `db/schema.sql`[cite: 2]:

```sql
CREATE DATABASE IF NOT EXISTS tododb;
USE tododb;

CREATE TABLE IF NOT EXISTS todos (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    done        BOOLEAN      DEFAULT FALSE,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

```

---

## 4. Environment Configuration

Create a file named `.env` in the root folder of the project.

```env
DB_HOST=todo-db.<API_ID>.<AWS_region>.rds.amazonaws.com
DB_NAME=tododb
DB_USER=admin
DB_PASS=YourSecretPassword

```

---

## 5. Infrastructure Configuration (`serverless.yml`)

```yaml
service: aws-node-http-api-project
frameworkVersion: '4'

provider:
  name: aws
  runtime: nodejs18.x
  region: eu-west-2
  stage: dev
  environment:
    DB_HOST: ${env:DB_HOST}
    DB_NAME: ${env:DB_NAME}
    DB_USER: ${env:DB_USER}
    DB_PASS: ${env:DB_PASS}
  iam:
    role:
      statements:
        - Effect: Allow
          Action:
            - logs:CreateLogGroup
            - logs:CreateLogStream
            - logs:PutLogEvents
          Resource: "*"

functions:
  createTodo:
    handler: handler.createTodo
    events:
      - http:
          path: todos
          method: post

  getTodos:
    handler: handler.getTodos
    events:
      - http:
          path: todos
          method: get

  getTodo:
    handler: handler.getTodo
    events:
      - http:
          path: todos/{id}
          method: get

  updateTodo:
    handler: handler.updateTodo
    events:
      - http:
          path: todos/{id}
          method: put

  deleteTodo:
    handler: handler.deleteTodo
    events:
      - http:
          path: todos/{id}
          method: delete

```

---

## 6. Setup & Deployment Guide

1. **Install Serverless CLI**: `npm install -g serverless`

2. **Install Local Packages**: `npm install`

3. **Migrate Database**: `mysql -h DB_HOST -u admin -p < db/schema.sql`

4. **Deploy to AWS**: `serverless deploy`


---

## 7. API Reference Matrix

| Method | Path | Description |
| --- | --- | --- |
| POST | `/todos` | Create a new ToDo

 |
| GET | `/todos` | List all ToDos

 |
| GET | `/todos/{id}` | Get specific ToDo details

 |
| PUT | `/todos/{id}` | Update title or status

 |
| DELETE | `/todos/{id}` | Remove a ToDo

 |

---

## 8. Development Engineering Journal: Issues & Resolutions

### Issue 1: Framework Version Mismatch

* **Symptom**: `No version found for 3` error.


* **Resolution**: Updated `frameworkVersion` to `'4'` in `serverless.yml` to match the installed CLI.



### Issue 2: MySQL Connection Timed Out

* **Symptom**: Error `2003 (HY000)`.


* **Resolution**: Updated RDS Security Group to allow inbound traffic on Port 3306 from the local IP.



### Issue 3: Unknown Database Error

* **Symptom**: `Unknown database 'todo-db'`.


* **Resolution**: Corrected `.env` to map `DB_HOST` to the endpoint and `DB_NAME` to the schema name (`tododb`).



```

```