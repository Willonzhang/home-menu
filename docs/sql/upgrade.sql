SET NAMES utf8mb4;
ALTER TABLE family_member
  ADD COLUMN last_ip VARCHAR(64) DEFAULT NULL COMMENT '最近使用IP' AFTER avatar,
  ADD UNIQUE KEY uk_member_name (name) COMMENT '同名即同一人',
  ADD INDEX idx_member_last_ip (last_ip);
ALTER TABLE family_member
  MODIFY name VARCHAR(32) COLLATE utf8mb4_bin NOT NULL COMMENT '昵称，仅汉字/英文/数字/-/_，区分大小写';
ALTER TABLE dish
  ADD COLUMN creator_id INT UNSIGNED DEFAULT NULL COMMENT '添加人，NULL表示未记录' AFTER category_id,
  ADD CONSTRAINT fk_dish_creator FOREIGN KEY (creator_id) REFERENCES family_member(id) ON DELETE SET NULL;
/* 管理员登录 */
CREATE TABLE admin_device (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id INT UNSIGNED NOT NULL COMMENT '哪个管理员',
  device_name VARCHAR(64) NOT NULL DEFAULT '我的电脑' COMMENT '设备备注',
  token_hash CHAR(64) NOT NULL UNIQUE COMMENT '令牌的SHA-256，原文不落库',
  last_used_at DATETIME DEFAULT NULL COMMENT '最近一次使用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_device_admin FOREIGN KEY (admin_id) REFERENCES admin(id) ON DELETE CASCADE
) COMMENT '受信任的管理员设备';