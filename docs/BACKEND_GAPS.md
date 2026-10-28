# DevSentinel Backend Gaps & Future API Proposals

This document tracks backend API enhancements and features proposed during the UI implementation.

---

## 1. Status Overview

| Capability | Current State | Proposed Dedicated Endpoint | Status |
|---|---|---|---|
| **Findings List & Itemized Violations** | Supplied in full via `GET /reporter/compliance` (`violations: Violation[]`) | `GET /reporter/findings` (with server-side pagination, severity filter, search query) | ✅ Client-side filtered, backend pagination proposed |
| **Living Documentation Drift** | Full audit supplied via `GET /docs/audit` (`WorkspaceDocAuditResult`) | `GET /docs/audit` | ✅ Fully implemented |
| **Compliance Score History / Sparkline** | Single current snapshot calculated on demand | `GET /reporter/history` (returns array of `{ timestamp, score, grade, commit_hash }`) | ⏳ Proposed enhancement |
| **Token Refresh Rotation** | Long-lived signed HMAC tokens with client expiration checks | `POST /auth/refresh` | ⏳ Proposed enhancement |

---

## 2. Proposed Specification Details

### 1. Dedicated Paginated Findings Endpoint
- **Path**: `GET /reporter/findings`
- **Query Parameters**:
  - `page`: integer (default 1)
  - `page_size`: integer (default 20)
  - `severity`: string (`CRITICAL` | `HIGH` | `MEDIUM` | `LOW`)
  - `rule_id`: string
  - `search`: string
- **Proposed Response Shape**:
  ```json
  {
    "success": true,
    "data": {
      "items": [
        {
          "rule_id": "SEC004",
          "message": "Hardcoded Secret Assignment detected in source code",
          "severity": "HIGH",
          "file_path": "backend/devsentinel/modules/auth/service.py",
          "line_number": 34,
          "column_number": 1,
          "snippet": "TOKEN_SECRET_KEY = ...",
          "recommendation": "Extract credentials into .env configuration."
        }
      ],
      "total": 22,
      "page": 1,
      "total_pages": 2
    }
  }
  ```

### 2. Historical Trend Sparkline
- **Path**: `GET /reporter/history`
- **Proposed Response Shape**:
  ```json
  {
    "success": true,
    "data": {
      "history": [
        { "timestamp": "2026-10-21T10:00:00Z", "score": 45, "grade": "D" },
        { "timestamp": "2026-10-25T14:30:00Z", "score": 55, "grade": "D" },
        { "timestamp": "2026-10-28T09:00:00Z", "score": 60, "grade": "C" }
      ]
    }
  }
  ```

### 3. Token Refresh Rotation
- **Path**: `POST /auth/refresh`
- **Headers**: `Authorization: Bearer <refresh_token>`
- **Proposed Response Shape**:
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJ...",
      "token_type": "bearer",
      "expires_in": 86400
    }
  }
  ```

