USE portfolio_db;

UPDATE portfolio_content
SET data_json = JSON_SET(
  data_json,
  '$.pageTitle', 'Jagriti Mandal | Full Stack Developer and AI/ML Developer',
  '$.metaDescription', 'Jagriti Mandal — Full Stack Developer and AI/ML Developer.'
)
WHERE content_type = 'profile' AND JSON_EXTRACT(data_json, '$.pageTitle') IS NULL;
