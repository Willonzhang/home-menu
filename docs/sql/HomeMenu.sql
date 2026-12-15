SET NAMES utf8mb4;
DROP DATABASE IF EXISTS home_menu;
CREATE DATABASE home_menu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE home_menu;
/* 菜品分类表 */
CREATE TABLE category (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(32) NOT NULL COMMENT '分类名：家常菜/汤羹/主食',
  sort          INT  NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
)  COMMENT '菜品分类';
/* 菜品表 */
CREATE TABLE dish (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id   INT UNSIGNED NOT NULL COMMENT '所属分类',
  creator_id    INT UNSIGNED DEFAULT NULL COMMENT '添加人，NULL表示未记录',
  name          VARCHAR(64) NOT NULL COMMENT '菜名',
  cover         VARCHAR(255) DEFAULT NULL COMMENT '封面图URL',
  description   VARCHAR(500) DEFAULT NULL COMMENT '一句话简介',
  tips          VARCHAR(500) DEFAULT NULL COMMENT '小贴士',
  difficulty    TINYINT NOT NULL DEFAULT 1 COMMENT '难度1-5',
  cook_time     INT DEFAULT NULL COMMENT '烹饪时长（分钟）',
  is_published  TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否上架：1是 0否',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_dish_category FOREIGN KEY (category_id) REFERENCES category(id)
 ) COMMENT '菜品';
/* 制作步骤表 */
CREATE TABLE dish_step (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dish_id       INT UNSIGNED NOT NULL COMMENT '所属菜品',
  step_order    INT NOT NULL COMMENT '第几步',
  content       VARCHAR(1000) NOT NULL COMMENT '步骤内容',
  image         VARCHAR(255) DEFAULT NULL COMMENT '步骤图URL',
  CONSTRAINT fk_step_dish FOREIGN KEY (dish_id) REFERENCES dish(id) ON DELETE CASCADE
) COMMENT '制作步骤';
/* 食材表 */
CREATE TABLE dish_ingredient (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dish_id       INT UNSIGNED NOT NULL COMMENT '所属菜品',
  name          VARCHAR(64) NOT NULL COMMENT '食材名',
  amount        VARCHAR(32) DEFAULT NULL COMMENT '用量：200g / 2勺',
  CONSTRAINT fk_ingredient_dish FOREIGN KEY (dish_id) REFERENCES dish(id) ON DELETE CASCADE
) COMMENT '食材';
/* 家庭成员表 */
CREATE TABLE family_member (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(32) COLLATE utf8mb4_bin NOT NULL COMMENT '昵称，仅汉字/英文/数字/-/_，区分大小写',
  avatar        VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  last_ip       VARCHAR(64) DEFAULT NULL COMMENT '最后使用IP',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_member_name (name) COMMENT '同名即同一人',
  INDEX idx_member_last_ip (last_ip)
) COMMENT '家庭成员';
ALTER TABLE dish
  ADD CONSTRAINT fk_dish_creator FOREIGN KEY (creator_id) REFERENCES family_member(id) ON DELETE SET NULL;
/* 点菜记录表 */
CREATE TABLE order_record (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dish_id       INT UNSIGNED NOT NULL,
  member_id     INT UNSIGNED NOT NULL,
  menu_date     DATE NOT NULL COMMENT '哪一天的菜单',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_dish_member_date (dish_id, member_id, menu_date) COMMENT '同人同天同菜只能点一次',
  CONSTRAINT fk_order_dish FOREIGN KEY (dish_id) REFERENCES dish(id),
  CONSTRAINT fk_order_member FOREIGN KEY (member_id) REFERENCES family_member(id)
) COMMENT '点菜记录';
/* 管理员表 */
CREATE TABLE admin (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(32) NOT NULL UNIQUE COMMENT '登录名',
  password      VARCHAR(255) NOT NULL COMMENT '密码',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT '管理员';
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