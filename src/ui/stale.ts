export type FormId = 'form-chassis' | 'form-train' | 'form-length';

function getResultsId(formId: FormId): string {
  return formId.replace('form-', 'results-');
}

function getHintId(formId: FormId): string {
  return formId.replace('form-', 'stale-hint-');
}

export function markStale(formId: FormId): void {
  const results = document.getElementById(getResultsId(formId));
  const hint = document.getElementById(getHintId(formId));
  if (results && results.innerHTML.trim() !== '') {
    results.classList.add('stale');
    if (hint) hint.style.display = 'inline';
  }
}

export function clearStale(formId: FormId): void {
  const results = document.getElementById(getResultsId(formId));
  const hint = document.getElementById(getHintId(formId));
  if (results) results.classList.remove('stale');
  if (hint) hint.style.display = 'none';
}
