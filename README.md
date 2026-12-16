# Ababil Support Center

Run `npm ci` and `npm run dev`, then open http://localhost:3000.

The default mode requests the list and filter metadata from the Ababil test API using server-side fetch. The API timed out during development, so the response fields still need verification against a live response.

## Local demo

For offline testing, add `USE_MOCK_DATA=true` to `.env.local` and restart the dev server. The dashboard displays a demo label and uses 96 generated requests from `lib/mockData.ts`. Remove that setting and restart to test the API. Production builds always use the API.

Search by reference or PO number, select filters and press Search. Click a selected category or status again to clear it. Unread can be combined with any status. Filters, sorting and pagination are stored in the URL.

Click a request to view its summary and description when available. The dialog uses the selected list item. The separate detail endpoint and new request creation are not connected yet.

Run `npm run lint` and `npm run build` to check the project.
