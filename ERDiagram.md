# Entity Relationship Diagram (ERD)

This document details the database schema for the Kanban Board application. It visualizes the relationships between Users, Boards, Tasks, and other core entities.

## 📊 Logic & Relationships flowchart

```mermaid
erDiagram
    User ||--o{ Account : "linked to (OAuth)"
    User ||--o{ Session : "has active"
    User ||--o{ Board : "owns"
    User ||--o{ BoardMember : "belongs to"
    User ||--o{ TaskAssignee : "assigned to"
    User ||--o{ Comment : "authors"
    User ||--o{ Notification : "receives"

    Board ||--|{ User : "owned by"
    Board ||--o{ BoardMember : "contains members"
    Board ||--o{ Column : "organized into"
    Board ||--o{ Invitation : "has pending"

    BoardMember }|--|| Board : "links to"
    BoardMember }|--|| User : "identifies"

    Column ||--|| Board : "part of"
    Column ||--o{ Task : "holds"

    Task ||--|| Column : "located in"
    Task ||--o{ TaskAssignee : "has assignees"
    Task ||--o{ TaskTag : "labeled with"
    Task ||--o{ Comment : "discussed in"
    Task ||--o{ Notification : "referenced in"

    TaskAssignee }|--|| Task : "refers to"
    TaskAssignee }|--|| User : "refers to"

    Invitation ||--|| Board : "grants access to"

    User {
        String id PK "Unique identifier (CUID)"
        String email "User email (Unique)"
        String name "Display name"
        String image "Profile picture URL"
    }

    Board {
        String id PK
        String name "Project title"
        String ownerId FK "Creator of the board"
    }

    BoardMember {
        String boardId FK
        String userId FK
        String role "MEMBER or ADMIN"
    }

    Column {
        String id PK
        String name "e.g., To Do, In Progress"
        Int order "Sort order index"
    }

    Task {
        String id PK
        String title
        String description
        Int order "Sort order within column"
    }
```

## 📖 Data Dictionary

### Core Entities

*   **User**: The central entity. Handles authentication (via NextAuth) and profile information.
*   **Board**: The main container for a project. A board is owned by one User but can have multiple Members.
*   **BoardMember**: A junction table linking Users to Boards, defining their role within that specific project.
*   **Column**: Represents a workflow stage (e.g., "Backlog", "Doing", "Done"). Ordered by an integer index.
*   **Task**: An individual unit of work. Resides in a specific Column and can be moved between them.

### Collaboration & Metadata

*   **TaskAssignee**: Links Users to Tasks, allowing multiple people to be responsible for a single task.
*   **Comment**: Threaded discussions attached to specific tasks.
*   **Invitation**: Temporary records storing tokens for inviting new members via email.
*   **Notification**: System alerts for users (e.g., "You were assigned to task X").

### Authentication (NextAuth Adapters)

*   **Account**: Stores OAuth provider details (Google, GitHub, etc.) linked to a User.
*   **Session**: Manages active user login sessions.
