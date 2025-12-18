# Modern Kanban Board Application

A robust, full-stack Kanban project management tool built with **Next.js**, **Prisma**, and **Shadcn UI**. Designed for seamless team collaboration, it features real-time updates, secure authentication, and a responsive, modern interface.

![Project Preview](/public/preview.png)

## 🚀 Key Features

*   **🗂️ Kanban Boards**: Create and manage multiple boards to organize different projects.
*   **📝 Columns & Tasks**: Flexible structure with customizable columns and task cards.
*   **👥 Team Collaboration**:
    *   Invite members via email or secure link.
    *   Role-based access (Owner/Member).
    *   Assign tasks to specific team members.
*   **🔔 Real-time Notifications**: Instant alerts for invites and task assignments.
*   **🔒 Secure Authentication**: Powered by NextAuth.js with comprehensive user session management.
*   **🎨 Modern UI/UX**:
    *   Responsive design using **Tailwind CSS**.
    *   Polished, accessible components from **Shadcn UI**.
    *   Interactive modals, popovers, and dropdowns.

## 🛠️ Tech Stack

*   **Framework**: [Next.js 15+ (App Router)](https://nextjs.org/)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Database**: [PostgreSQL](https://www.postgresql.org/)
*   **ORM**: [Prisma](https://www.prisma.io/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [Shadcn UI](https://ui.shadcn.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Authentication**: [NextAuth.js](https://next-auth.js.org/)

## 🏁 Getting Started

### Prerequisites

*   Node.js (v18+)
*   PostgreSQL database

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/Phatcharaphon14/kanban-app.git
    cd kanban-app
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory:
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/kanban_db"
    NEXTAUTH_SECRET="your-super-secret-key"
    NEXTAUTH_URL="http://localhost:3000"
    ```

4.  **Database Migration**
    ```bash
    npx prisma db push
    ```

5.  **Run Development Server**
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) to start managing your projects!

## 🤝 Contributing

Contributions are always welcome! Please feel free to submit a Pull Request.

## Database Schema (ER Diagram)

```mermaid
erDiagram
    User ||--o{ Account : "has (OAuth)"
    User ||--o{ Session : "has"
    User ||--o{ Board : "owns"
    User ||--o{ BoardMember : "member of"
    User ||--o{ TaskAssignee : "assigned to"
    User ||--o{ Comment : "writes"
    User ||--o{ Notification : "receives"

    Board ||--|{ User : "owned by"
    Board ||--o{ BoardMember : "has members"
    Board ||--o{ Column : "contains"
    Board ||--o{ Invitation : "has pending invites"

    BoardMember }|--|| Board : "belongs to"
    BoardMember }|--|| User : "represents"

    Column ||--|| Board : "belongs to"
    Column ||--o{ Task : "contains"

    Task ||--|| Column : "in"
    Task ||--o{ TaskAssignee : "assigned to"
    Task ||--o{ TaskTag : "tagged with"
    Task ||--o{ Comment : "has comments"
    Task ||--o{ Notification : "linked to"

    TaskAssignee }|--|| Task : "for"
    TaskAssignee }|--|| User : "is"

    Comment ||--|| Task : "on"
    Comment ||--|| User : "by"

    Notification ||--|| User : "for"
    Notification |o--o| Task : "related to"

    Invitation ||--|| Board : "for"

    User {
        String id PK
        String email
        String name
        String password
        String image
    }

    Board {
        String id PK
        String name
        String ownerId FK
        DateTime createdAt
    }

    BoardMember {
        String id PK
        String boardId FK
        String userId FK
        String role
    }

    Column {
        String id PK
        String name
        String boardId FK
        Int order
    }

    Task {
        String id PK
        String title
        String description
        String columnId FK
        Int order
    }

    Invitation {
        String id PK
        String email
        String token
        DateTime expires
    }
```
