UPDATE portfolio_content
SET data_json = JSON_SET(
  data_json,
  '$.linkedinUrl', COALESCE(JSON_UNQUOTE(JSON_EXTRACT(data_json, '$.linkedinUrl')), ''),
  '$.whatsappNumber', COALESCE(JSON_UNQUOTE(JSON_EXTRACT(data_json, '$.whatsappNumber')), '')
)
WHERE content_type = 'profile' AND JSON_TYPE(data_json) = 'OBJECT';
