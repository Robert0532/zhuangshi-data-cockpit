SET NAMES utf8mb4;
START TRANSACTION;
-- 业务菜单增量更新，可重复执行。
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'领导驾驶总仓',1,'/leadership','business/index','business:leadership:cockpit','C','DataAnalysis','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/leadership');
UPDATE sys_menu SET order_num = CASE path
  WHEN '/market' THEN 3 WHEN '/delivery' THEN 4 WHEN '/commercial' THEN 5
  WHEN '/design' THEN 6 WHEN '/region' THEN 7 WHEN '/assets' THEN 8
  ELSE order_num END
WHERE parent_id=0 AND path IN ('/market','/delivery','/commercial','/design','/region','/assets');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'在建项目台账',2,'/project-ledger','business/ProjectLedger','business:project:ledger','C','List','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/project-ledger');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'市场经营',3,'/market',NULL,NULL,'M','TrendCharts','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/market');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'数据填报',1,'report','business/index','business:market:report','C','EditPen','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/market' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='report');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'驾驶舱',2,'cockpit','business/index','business:market:cockpit','C','DataAnalysis','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/market' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='cockpit');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'生产履约',4,'/delivery',NULL,NULL,'M','Management','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/delivery');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'数据填报',1,'report','business/index','business:delivery:report','C','EditPen','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/delivery' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='report');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'驾驶舱',2,'cockpit','business/index','business:delivery:cockpit','C','DataAnalysis','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/delivery' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='cockpit');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'商务采购',4,'/commercial',NULL,NULL,'M','ShoppingCart','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/commercial');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'数据填报',1,'report','business/index','business:commercial:report','C','EditPen','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/commercial' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='report');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'驾驶舱',2,'cockpit','business/index','business:commercial:cockpit','C','DataAnalysis','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/commercial' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='cockpit');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'设计管理',5,'/design',NULL,NULL,'M','Brush','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/design');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'数据填报',1,'report','business/index','business:design:report','C','EditPen','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/design' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='report');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'驾驶舱',2,'cockpit','business/index','business:design:cockpit','C','DataAnalysis','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/design' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='cockpit');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'片区管理',6,'/region',NULL,NULL,'M','Location','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/region');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'数据填报',1,'report','business/index','business:region:report','C','EditPen','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/region' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='report');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'驾驶舱',2,'cockpit','business/index','business:region:cockpit','C','DataAnalysis','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/region' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='cockpit');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT 0,'资产管理',8,'/assets',NULL,NULL,'M','Coin','0','0',NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM sys_menu WHERE parent_id=0 AND path='/assets');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'数据填报',1,'report','business/index','business:assets:report','C','EditPen','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/assets' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='report');
INSERT INTO sys_menu (parent_id,menu_name,order_num,path,component,perms,menu_type,icon,visible,status,create_time,update_time)
SELECT p.id,'驾驶舱',2,'cockpit','business/index','business:assets:cockpit','C','DataAnalysis','0','0',NOW(),NOW() FROM sys_menu p
WHERE p.parent_id=0 AND p.path='/assets' AND NOT EXISTS (SELECT 1 FROM sys_menu c WHERE c.parent_id=p.id AND c.path='cockpit');
UPDATE sys_menu SET order_num=100 WHERE parent_id=0 AND path='/system';
INSERT INTO sys_role_menu (role_id,menu_id)
SELECT r.id,m.id FROM sys_role r CROSS JOIN sys_menu m LEFT JOIN sys_menu p ON p.id=m.parent_id
WHERE r.role_key='admin' AND ((m.parent_id=0 AND m.path IN ('/leadership','/project-ledger','/market','/delivery','/commercial','/design','/region','/assets')) OR (p.parent_id=0 AND p.path IN ('/leadership','/project-ledger','/market','/delivery','/commercial','/design','/region','/assets') AND m.path IN ('report','cockpit')))
AND NOT EXISTS (SELECT 1 FROM sys_role_menu rm WHERE rm.role_id=r.id AND rm.menu_id=m.id);
COMMIT;
