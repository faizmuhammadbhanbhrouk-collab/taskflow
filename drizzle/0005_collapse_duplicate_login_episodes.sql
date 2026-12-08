DELETE FROM `login_logs`
WHERE EXISTS (
  SELECT 1
  FROM `login_logs` AS `prev`
  WHERE lower(`prev`.`username`) = lower(`login_logs`.`username`)
    AND `prev`.`id` < `login_logs`.`id`
    AND `login_logs`.`at` - `prev`.`at` <= 120000
    AND NOT EXISTS (
      SELECT 1
      FROM `login_logs` AS `mid`
      WHERE lower(`mid`.`username`) = lower(`login_logs`.`username`)
        AND `mid`.`id` > `prev`.`id`
        AND `mid`.`id` < `login_logs`.`id`
    )
);
