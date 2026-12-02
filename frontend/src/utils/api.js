export async function parseApiResponse(response) {
  const raw = await response.text();

  if (!raw || !raw.trim()) {
    return {
      success: false,
      message:
        response.status >= 500
          ? 'Backend API server is not responding (HTTP 500). Please make sure the backend server is running on port 5000.'
          : `Empty response from server (HTTP ${response.status}).`,
    };
  }

  try {
    const parsed = JSON.parse(raw);
    if (!response.ok && parsed && typeof parsed.success === 'undefined') {
      return { success: false, ...parsed };
    }
    return parsed;
  } catch {
    return {
      success: false,
      message:
        response.status >= 500
          ? 'Backend API error. Please check that the backend server is running properly.'
          : `Unexpected response from server (HTTP ${response.status}).`,
    };
  }
}
