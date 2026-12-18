# OPS Role-Permission Map for Wizard Audits

Reference for which roles can perform which actions. Use this during Phase 5 of the audit.

## How Access Resolves (read first)

OPS gates by permission, never by role name. `PermissionStore.can()` (`ops-ios/OPS/Utilities/PermissionStore.swift`) resolves in this order:

1. **Feature flags** — a permission blocked by a disabled flag is denied for everyone, admins included.
2. **Company admins** — the account holder, members of `companies.admin_ids`, and users with `users.is_company_admin` hold every permission at scope `all` (`AdminAuthority`). This is an account fact, not a role.
3. **Role grants** — everyone else gets their role's `role_permissions` rows (a preset role or a company custom role), adjusted by per-member `user_permission_overrides`.

`can("x")` checks scope `all` unless the call site passes `requiredScope:` — an `assigned` or `own` grant does not satisfy it. The preset tables below are defaults read from the live database on 2026-09-28. Custom roles and overrides can differ, so re-query `role_permissions` before relying on a cell.

## Role Hierarchy (preset roles)

| Role | Hierarchy | Wizard Tier | Description |
|---|---|---|---|
| Admin | 1 | Admin | Full system access including billing and role assignment |
| Owner | 2 | Admin | Full access, company settings and integrations (the preset also grants billing and role assignment) |
| Office | 3 | Office | Full project and financial access. No company settings |
| Operator | 4 | Office | Lead tech. Scoped to assigned work. Creates estimates |
| Crew | 5 | Field | Field-only. Views and edits assigned work |
| Unassigned | 99 | Field | New team member. Role not yet set by admin. `WizardTriggerService` skips every wizard |

## Tab Gates (iOS `MainTabView`)

| Tab | Gate |
|---|---|
| Home | Everyone |
| Leads | Lead access (`leadAccessPolicy.canViewAny`) AND the `pipeline` feature flag |
| Books | Any of `finances.view`, `estimates.view`, `accounting.view`, `expenses.view` |
| Job board | Everyone |
| Catalog | `catalog.view` at scope `all` |
| Schedule | Everyone |
| Settings | Everyone |

## Job Board Sections

Gated by `job_board.manage_sections` (`JobBoardView.visibleSections`), not by role:

| Section | With `job_board.manage_sections` (preset Admin, Owner, Office) | Without it (preset Operator, Crew, Unassigned) |
|---|---|---|
| PROJECTS | Yes | No |
| TASKS | Yes | No |
| BOARD (Kanban) | Default | No |
| MY TASKS | No | Default |
| MY PROJECTS | No | Yes |
| Section selector visible | Yes | Yes (two sections) |

**Key**: Wizard Job Board steps auto-navigate to PROJECTS or MY PROJECTS (`WizardStateManager.sectionTarget`).

## Project & Task Permissions

| Permission | Admin | Owner | Office | Operator | Crew | Unassigned |
|---|---|---|---|---|---|---|
| `projects.view` | all | all | all | all | assigned | assigned |
| `projects.edit` | all | all | all | assigned | **No** | **No** |
| `projects.create` | Yes | Yes | Yes | Yes | No | No |
| `projects.delete` | Yes | Yes | No | No | No | No |
| `tasks.view` | all | all | all | all | assigned | assigned |
| `tasks.edit` | all | all | all | assigned | assigned | No |
| `tasks.change_status` | all | all | all | assigned | assigned | No |
| `tasks.create` | Yes | Yes | Yes | Yes | No | No |

## Financial Permissions

| Permission | Admin | Owner | Office | Operator | Crew | Unassigned |
|---|---|---|---|---|---|---|
| `pipeline.view` | Yes | Yes | Yes | **assigned** | No | No |
| `estimates.create` | Yes | Yes | Yes | Yes | No | No |
| `expenses.create` | Yes | Yes | Yes | Yes | Yes | No |
| `expenses.approve` | Yes | Yes | Yes | No | No | No |
| `finances.view` | Yes | Yes | Yes | No | No | No |

## System Permissions

| Permission | Admin | Owner | Office | Operator | Crew | Unassigned |
|---|---|---|---|---|---|---|
| `job_board.manage_sections` | Yes | Yes | Yes | **No** | **No** | **No** |
| `settings.company` | Yes | Yes | No | No | No | No |
| `settings.billing` | Yes | Yes | No | No | No | No |
| `team.assign_roles` | Yes | Yes | No | No | No | No |
| `team.manage` | Yes | Yes | No | No | No | No |
| `catalog.view` | Yes | Yes | Yes | Yes | Yes | No |
| `inventory.manage` | Yes | Yes | Yes | No | No | No |
| `map.view_crew_locations` | Yes | Yes | Yes | No | No | No |

## FAB (Floating Action Button) Visibility

Permission-driven, not role-driven (`MainTabView.fabVisible`, `FloatingActionMenu.canShowFAB`):

- **Hidden** on Settings, during initial sync or project loading, in schedule selection mode, behind the map overlay, in project mode, when the tab bar is hidden, when the keyboard is up, or when a detail screen owns the bottom edge.
- **Shown** on Schedule for every signed-in user and on Catalog with catalog access. Elsewhere only when the user can create, edit or convert leads, can start a walk-up site visit, or holds one of `projects.create`, `tasks.create`, `clients.create`, `estimates.create`, `invoices.create`, `invoices.record_payment`, `expenses.create`, `pipeline.manage` (`FABPermissionGate`).
- **Menu items** each carry their own gate: New Project `projects.create`, New Task `tasks.create`, New Client `clients.create`, New Task Type `tasks.create`, New Estimate `estimates.create`, New Expense `expenses.create`.

## Swipe Capabilities

| Entity | Gate | How it is checked |
|---|---|---|
| Swipe project status | `projects.edit` | `UniversalJobBoardCard.canSwipe` checks scope `all`, so an `assigned` grant (preset Operator) cannot swipe there |
| Swipe task status | `tasks.change_status` | Same card, scope `all`, so `assigned` grants (preset Operator, Crew) cannot swipe there; the task sheet's status buttons use the scope-aware `ProjectTask.canChangeStatus` |
| Swipe estimate | Card status (draft or approved) | No permission check on `EstimateCard` itself; check the screen that lists it |
| Swipe invoice | Card status (needs payment) | No permission check on `InvoiceCard` itself; check the screen that lists it |

## Scope Filtering Impact

When a permission has scope `assigned` or `own` instead of `all`:

| Scope | Effect on Data |
|---|---|
| `all` | User sees all company data |
| `assigned` | User sees only entities where they are in `teamMembers` |
| `own` | User sees only entities they created |

**Critical for wizard audits**: When checking "does the user have projects?", check ASSIGNED project count for crew/operator, not total company count.
