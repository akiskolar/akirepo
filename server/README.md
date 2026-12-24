# Portfolio API

Spring Boot 3 REST API backed by MongoDB. The React app reads projects from `GET /api/projects`.

## Run locally with Docker Compose

From the repository root:

```bash
docker compose up --build
```

This starts MongoDB on port `27017` and the API on port `8080`. The API uses the local database by default. Stop the services with `Ctrl+C`, or run `docker compose down` from another terminal.

## Use MongoDB Atlas

Set `MONGODB_URI` in your shell before starting Compose. Keep the password private and URL-encode special characters in it.

PowerShell:

```powershell
$env:MONGODB_URI = "mongodb+srv://akiskolar:YOUR_PASSWORD@cluster1.pifyyr2.mongodb.net/aklilu?retryWrites=true&w=majority"
docker compose up --build
```

macOS/Linux:

```bash
export MONGODB_URI='mongodb+srv://akiskolar:YOUR_PASSWORD@cluster1.pifyyr2.mongodb.net/aklilu?retryWrites=true&w=majority'
docker compose up --build
```

## Verify the API

```bash
curl http://localhost:8080/api/projects
```

The endpoint returns a JSON array, ordered by `sortOrder`. Project documents belong in the MongoDB `projects` collection and use these fields:

```json
{
  "title": "Project title",
  "description": "Short project description",
  "url": "https://example.com/project",
  "visual": "pwa",
  "featured": true,
  "sortOrder": 1
}
```

Supported `visual` values are `pwa`, `table`, and `angular`, matching the frontend grid.

The API does not write sample records automatically. To load the portfolio's three public GitHub projects into the local Compose database once:

```bash
docker compose exec mongodb mongosh aklilu --eval 'db.projects.insertMany([
  {
    title: "Angular Progressive Web App",
    description: "A modern Angular project exploring installable, resilient web experiences.",
    url: "https://github.com/akiskolar/angular-progressive-web-app",
    visual: "pwa",
    featured: true,
    sortOrder: 1
  },
  {
    title: "Table & Form Array",
    description: "An Angular interface focused on dynamic forms and table interactions.",
    url: "https://github.com/akiskolar/angular-table-checkbox-formarray",
    visual: "table",
    featured: false,
    sortOrder: 2
  },
  {
    title: "Angular Project",
    description: "A web application experiment built with Angular and TypeScript.",
    url: "https://github.com/akiskolar/angularproject",
    visual: "angular",
    featured: false,
    sortOrder: 3
  }
])'
```

Only run the insert once; MongoDB generates the document IDs.

## Run tests

With Maven installed and Java 21+:

```bash
cd server
mvn test
```
