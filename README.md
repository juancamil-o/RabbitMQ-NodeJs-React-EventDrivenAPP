# Event-Driven Messaging System

This is a technical proof of concept demonstrating an Event-Driven Architecture using **Node.js**, **React**, and **RabbitMQ**.

## 🚀 Getting Started

The easiest way to run the project is using Docker Compose.

### Prerequisites

- [Docker](https://www.docker.com/get-started) installed on your machine.
- [Docker Compose](https://docs.docker.com/compose/install/) (usually included with Docker Desktop).

### How to Run

1.  Clone this repository or navigate to the project root.
2.  Run the following command to build and start the containers:

    ```bash
    docker-compose up --build
    ```

3.  Wait for the services to start. You should see logs indicating that the backend connected to RabbitMQ and the frontend is ready.

### Accessing the Application

-   **Frontend**: Open [http://localhost:5173](http://localhost:5173) in your browser.
-   **Backend API**: Running on `http://localhost:3000`.
-   **RabbitMQ Management**: Open [http://localhost:15672](http://localhost:15672) (User: `guest`, Password: `guest`) to inspect queues and exchanges.

## 🏗 Architecture

The system follows a **Ports and Adapters (Hexagonal)** architecture:

-   **Frontend**: React application (Vite) that communicates with the backend via REST and WebSockets (Socket.IO).
-   **Backend**: Node.js/Express application.
    -   **API**: Receives messages via HTTP POST.
    -   **Broker**: Publishes messages to RabbitMQ (`messages_queue`) with a `PENDING` status.
    -   **Worker**: Consumes messages from RabbitMQ, simulates a 10-second processing delay, and updates the status to `PROCESSED`.
    -   **Real-time Updates**: Notifies the frontend via WebSockets when a message is created or processed.
