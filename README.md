# Fin

Fin is a backend API for managing pet adoptions and centralizing records that might otherwise be kept in separate spreadsheets. It supports pet and adopter records, adoption forms, review of submissions, photos, and imports from an existing XLSX spreadsheet.

## How it works

1. A user signs in and receives a JWT in an HTTP-only cookie. Protected API routes require that cookie.
2. A signed-in user can register and manage pets, view adoption information, and upload photos. Pet lists support pagination and include filters for available pets and pets needing castration.
3. An administrator creates an adoption form request for a pet. The API returns a token, reusing an active request for the same pet when available. The token can be used to retrieve the form's status and submit a response without signing in.
4. The submission is saved for review and the request is consumed. A signed-in user can list received responses and accept or reject them. Acceptance attempts to create the adopter and adoption records and updates the response status; processing failures are recorded on the response.
5. Photos are resized and uploaded to S3. The API stores their metadata in MySQL and provides temporary signed URLs, cached in Redis.

The repository contains the API; it does not include a frontend. Form tokens and API responses can be used by a separate client application.

## Stack and technologies

- **Node.js 22 and TypeScript**: runtime and application language; TypeScript compiles to ES modules.
- **Express 5**: HTTP routes, JSON requests, and authentication middleware.
- **Prisma 7 and MySQL 8**: data access and relational storage, using the Prisma MariaDB driver adapter.
- **Redis 7**: caching, including signed photo URLs.
- **AWS S3**: image storage, accessed through the AWS SDK and signed URLs.
- **JWT, bcrypt, and Node.js crypto**: cookie-based authentication, password hashing, AES-256-GCM encryption, and HMAC hashing for sensitive identifiers.
- **Multer and Sharp**: multipart uploads and image resizing.
- **SheetJS (xlsx) and file-type**: spreadsheet parsing and file validation.
- **Docker and Docker Compose**: container images and local service orchestration. Nodemon and ts-node support local development.

## Architecture and directory structure

The application separates business rules from infrastructure through entities, use cases, repository interfaces, and service interfaces. At startup, `ContainerFactory` connects Prisma and Redis and constructs the repositories and services used by the routes.

```text
.
├── prisma/schema.prisma          # Database models
├── prisma.config.ts              # Prisma CLI configuration
├── src/
│   ├── index.ts                  # Application entry point
│   ├── CreateWebServer.ts        # Middleware, containers, and routers
│   ├── domain/                   # Entities and value objects
│   ├── usecases/                 # Application workflows
│   ├── infra/
│   │   ├── routers/              # Public and authenticated HTTP endpoints
│   │   ├── interface_repository/ # Repository contracts
│   │   ├── interface_services/  # Service contracts
│   │   ├── prisma/               # Prisma repositories and mappers
│   │   ├── services/             # S3, Redis, encryption, queries, and XLSX
│   │   └── container/            # Dependency construction
│   └── lib/                      # Prisma and Redis clients
├── Dockerfile                    # Multi-stage application image
├── docker-compose.yaml           # Application, MySQL, and Redis
├── docker-compose.dev.yaml       # MySQL and Redis for local development
├── docker-compose.prod.yaml      # Production-oriented Compose configuration
└── package.json                  # Dependencies and scripts
```

The Prisma schema defines users, owners, pets, adoptions, form requests and responses, photo metadata, and event logs. A pet can have one adoption; an owner can have multiple adoptions. A form request can have one response. Photo metadata identifies the associated resource, while the image itself is stored in S3.

## Getting started

### Prerequisites

- Node.js 22 and npm
- Docker and Docker Compose, for the supplied MySQL and Redis services
- An AWS S3 bucket and credentials with appropriate access for photo operations

### Local development

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/LuisFelipeMarrote/fin.git
   cd fin
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values described below. For a locally running API using the development Compose file, use `localhost` for the database and Redis hosts and configure their exposed ports.

   ```bash
   cp .env.example .env
   ```

3. Start MySQL and Redis. The development Compose file starts these services only; the API runs separately on your host.

   ```bash
   docker compose -f docker-compose.dev.yaml up -d
   ```

4. Generate the Prisma client and apply the schema to the development database. The repository ignores migrations, so `db push` can be used to initialize a development database from the schema.

   ```bash
   npx prisma generate
   npx prisma db push
   npm run dev
   ```

The API listens on `PORT`, or `7001` if it is unset. Prisma CLI commands use `DATABASE_URL`; the running application uses the individual `DATABASE_*` connection settings. Ensure both point to the same database. The API connects to both MySQL and Redis during startup and constructs the S3 service even if photos are not yet used.

To build and run the compiled application:

```bash
npm run build
npm start
```

The default Compose file can instead build and run the API alongside MySQL and Redis:

```bash
docker compose up --build
```

Inside the Compose network, the application uses `mysql_db` and `redis` as hosts. Its database and Redis ports must match the ports inside those containers (3306 and 6379 respectively). The Compose setup does not apply the database schema automatically. The production Compose file is provided as a starting point; check its image/build configuration and provision the schema before using it.

### Environment variables

| Variables | Purpose |
| --- | --- |
| `PORT` | API listening port; defaults to 7001 when running the application directly. |
| `DATABASE_URL` | Prisma CLI connection URL, used for schema operations. |
| `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USER`, `DATABASE_PASSWORD` | Runtime database connection; also used by Compose to configure MySQL and its exposed development port. |
| `DATABASE_ROOT_PASSWORD` | MySQL root password for Compose. |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD` | Redis connection; Compose uses the password to configure Redis. |
| `JWT_SECRET` | Secret used to sign and verify login tokens. |
| `ENCRYPTION_KEY`, `ENCRYPTION_KEY_ID` | AES-256-GCM key and its identifier. The key is passed as a UTF-8 string and must be 32 bytes long. |
| `HASH_SECRET` | HMAC secret used when hashing sensitive identifiers. |
| `AWS_BUCKET_NAME`, `AWS_BUCKET_REGION`, `AWS_ACCESS_KEY`, `AWS_SECRET_ACCESS_KEY` | S3 bucket, region, and credentials. |

The example file also contains `DATABASE_DEV_URL`, `DATABASE_USER_URL`, `DATABASE_DEV_USER_URL`, and `DATABASE_ROOT_USER`; the current application and Prisma configuration do not read them. Keep `.env` and real credentials private.

## API overview

All routes use the `/api` prefix. JSON endpoints expect `Content-Type: application/json`. The login cookie is marked `Secure`, so browser clients need a secure context. There is currently no public registration or bootstrap endpoint: creating the first user requires provisioning a user record with a bcrypt-hashed password outside the API. Subsequent users can be created through the protected endpoint.

### Public routes

| Method and path | Purpose |
| --- | --- |
| `POST /api/login` | Authenticate with `email` and `password`; sets a one-hour token cookie. |
| `GET /api/form-requests/:token` | Retrieve a form request's status and context. |
| `POST /api/form-response/:token` | Submit a JSON object under `payload` for an active form request. |

For an adoption form, the submission payload uses `name`, `phone`, `email`, `fullAddress`, `personId`, and optionally `definitiveName`. The personal identifier is encrypted before the response is stored.

### Authenticated routes

| Method and path | Purpose |
| --- | --- |
| `GET /api/me` | Retrieve the current user. |
| `POST /api/user` | Create a user with `name`, `email`, `password`, and optional `role`. |
| `POST /api/export` | Import an XLSX file in multipart field `file`; administrator only. Despite its name, this route imports data. |
| `POST /api/pets` | Register a pet. |
| `GET /api/pets` | List pets; accepts `page` and `pageSize`. |
| `GET /api/pets/available` | List available pets; accepts pagination parameters. |
| `GET /api/pets/needs-castration` | List pets needing castration; accepts `date`, `page`, and `pageSize`. |
| `PUT /api/pets/:id` | Update a pet. |
| `DELETE /api/pets/:id` | Delete a pet, subject to adoption checks. |
| `POST /api/pets/:id/adopt` | Record an adoption using body fields `owner_id`, `pet_id`, `def_name`, and `date`. The implementation uses `pet_id` from the body. |
| `GET /api/pets/:id/adoption` | Retrieve adoption information for a pet. |
| `POST /api/adoption-form-requests` | Create or reuse an adoption form token for `pet_id`, with optional `expiresAt`; administrator only. |
| `GET /api/adoption-form-requests/active` | List open adoption forms. |
| `GET /api/form-responses/received` | List received adoption form responses. |
| `POST /api/form-responses/:id/accept` | Process an adoption response. Check the response's status for processing failures. |
| `POST /api/form-responses/:id/reject` | Mark a form response as rejected. |
| `POST /api/photos` | Upload multipart field `image`, with `resource_id` and optional `resource` (defaults to `pet`). |
| `DELETE /api/photos/:id` | Delete a photo and its stored object. |

The XLSX importer reads the first worksheet and expects columns such as `nome`, `adotante`, `data_adocao`, `telefone`, `endereco`, `saude`, and `castracao`. It currently generates placeholder email addresses and personal identifiers for imported owners; review and correct imported records as needed. Uploads to this route are limited to 15 MB.

## Contributing

Contributions are welcome. Fork the repository and submit a pull request describing the change and how it was validated. The package currently defines development, build, and start scripts, but no automated test script.

## License

The package metadata declares the ISC license. No standalone license file is currently included in the repository.

## Contact

For questions or feedback, contact luisfelipe.marrote@gmail.com.
