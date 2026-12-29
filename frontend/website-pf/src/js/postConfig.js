import yaml from 'js-yaml';

export default async function fetchPostConfig(path) {
  const url = import.meta.env.VITE_WEB_URL + '/posts/' + path + '/config';
  const response = await fetch(url + '.json', { cache: 'reload' });
  // Older posts only have YAML. S3 may return 403 for a missing key.
  if (response.status === 403 || response.status === 404) {
    const legacy = await fetch(url + '.yml', { cache: 'reload' });
    if (!legacy.ok) return null;
    return yaml.load(await legacy.text());
  }
  if (!response.ok) return null;
  return response.json();
}
