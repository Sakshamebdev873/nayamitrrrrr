/** Pulls a readable message out of an axios error. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.msg || error?.response?.data?.message || error?.response?.data?.error || fallback;
}
