UPDATE menu_items AS m
JOIN roles AS r ON r.id = m.role_id
SET m.is_active = FALSE
WHERE m.menu_key = 'primary.experience'
  AND m.menu_group = 'primary'
  AND r.name = 'visitor';
