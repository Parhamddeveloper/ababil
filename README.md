# Ababil Support Center

Run `npm ci` and `npm run dev`, then open http://localhost:3000. No environment variables are required.

The dashboard uses the Ababil test API at https://ababilb2b.ir/api/mock/support. Next.js fetches the request list and filter metadata on the server. Opening a request fetches its details in the browser.

Press Ctrl+K or Cmd+K to focus search. Desktop quick search runs after 400 ms of inactivity or immediately on Enter. The filter form applies on Search. Click a selected category or status again to clear it. Unread can be combined with any status. Filters, sorting and pagination are stored in the URL.

Click a row to see the booking, messages, status history and attachment information.

Use New Request with synthetic data only. The test API returns a simulation ID and `persisted: false`. Submissions do not appear in the list.

Run `npm run lint` and `npm run build` to check the project.

## Test scenarios

Open `/?scenario=slow`, `/?scenario=empty`, `/?scenario=error` or `/?scenario=rate_limit` to test list loading, empty results, HTTP 503 or HTTP 429. The list retries a 503 once. For 429 the retry button waits for the server's Retry-After interval. Remove the scenario parameter to resume normal requests.
