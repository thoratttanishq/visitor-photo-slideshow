# Architecture

## Stack choice

Node’s built-in HTTP, filesystem, crypto, and test modules keep this explainable assignment dependency-free. Vanilla browser code keeps upload/display behavior visible without framework abstractions. JSON metadata and image files make the prototype easy to inspect and move, with the known limit that one persistent server process is required.

## Data model

`data/visitors.json` stores an array of visitor records:

```json
{"key":"normalized visitor name","name":"Display Name","consent":true,"photos":[{"file":"random-id.jpg","addedAt":"ISO-8601"}]}
```

The normalized name is the lookup key. The original display name and photo metadata are kept in the record. Image bytes live in `data/photos/` under UUID filenames. The public API returns only names, image URLs, and upload timestamps.

## Request flow

```mermaid
flowchart LR
  V[Visitor browser] -->|name, consent, photos| H[Node HTTP server]
  H -->|validate types, sizes, count| H
  H -->|image bytes| F[(data/photos)]
  H -->|visitor and photo metadata| J[(visitors.json)]
  J -->|public photo list| D[Shared display browser]
  F -->|image response| D
  J -->|recent photos| W[Upload page wall]
```

## API

- `POST /api/uploads`: accepts `{name, consent, photos:[{type,data}]}`; returns `201` or a `400` error.
- `GET /api/visitors`: returns consenting visitors and their photos for the public wall/display.
- `GET /photos/:filename`: serves a stored image using a server-generated basename.

## Concurrency and deployment

Uploads are processed per request and filesystem writes are synchronous, so updates to the JSON file do not interleave within one process. This trades throughput for a simple consistency model. Multiple server processes, network storage, or large events require a transactional database and shared object storage. Do not deploy on an ephemeral filesystem.
