# Project Name

## Description

Backend application to centralize adopter records, replacing manual processes and decentralized spreadsheets.

---

## Directory Structure

The repository is organized as follows:

```
.
├── .dockerignore          # Specifies files and directories to ignore in Docker builds
├── .env                   # Environment variables configuration
├── .gitignore             # Specifies files and directories to ignore in Git
├── .prettierrc            # Prettier configuration for code formatting
├── docker-compose.dev.yaml # Docker Compose configuration for development
├── docker-compose.prod.yaml # Docker Compose configuration for production
├── docker-compose.yaml    # Default Docker Compose configuration
├── Dockerfile             # Dockerfile for building the application image
├── package.json           # Node.js dependencies and scripts
├── prisma.config.ts       # Prisma ORM configuration
├── tsconfig.json          # TypeScript configuration
├── prisma/                # Prisma schema and migrations
└── src/                   # Application source code
```

---

## Stacks and Technologies Used

This project leverages the following stacks and technologies:

-   **Node.js**: JavaScript runtime for building the backend application.
-   **TypeScript**: Superset of JavaScript for type-safe development.
-   **Prisma**: ORM for database management and queries.
-   **MySQL**: Relational database for data storage.
-   **Docker**: Containerization platform for consistent development and deployment.
-   **Docker Compose**: Tool for defining and running multi-container Docker applications.
-   **Prettier**: Code formatter for maintaining consistent code style.

---

## Getting Started

### Prerequisites

Ensure you have the following installed:

-   [Node.js](https://nodejs.org/)
-   [Docker](https://www.docker.com/)
-   [Docker Compose](https://docs.docker.com/compose/)

### Installation

1. Clone the repository:

    ```bash
    git clone https://github.com/LuisFelipeMarrote/fin.git
    cd fin
    ```

2. Install dependencies:

    ```bash
    npm install
    ```

3. Set up environment variables:

    - Copy the `.env.example` file to `.env` and configure the necessary variables.

4. Start the application:
    - For development:
        ```bash
        docker-compose -f docker-compose.dev.yaml up
        ```
    - For production:
        ```bash
        docker-compose -f docker-compose.prod.yaml up
        ```

---

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request with your changes.

---

## License

This project is licensed under the MIT License.

---

## Contact

For any questions or feedback, please contact luisfelipe.marrote@gmail.com.
