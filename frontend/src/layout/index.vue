<template>
  <el-container class="layout">
    <el-aside width="252px" class="aside">
      <div class="brand">
        <div class="brand-mark">建</div>
        <div class="brand-copy">
          <strong>中建装饰公司智慧驾驶舱系统</strong>
          <span>CONSTRUCTION DATA HUB</span>
        </div>
      </div>

      <div class="workspace-switch">
        <div class="workspace-mark">中</div>
        <div class="workspace-copy">
          <strong>公司数据中心</strong>
          <span>{{ userStore.user.deptName || '组织工作空间' }}</span>
        </div>
        <el-icon class="workspace-chevron"><ArrowDown /></el-icon>
      </div>

      <div class="nav-caption">工作台</div>
      <el-scrollbar class="nav-scroll">
        <el-menu :default-active="activeMenu" router unique-opened class="menu">
          <template v-for="m in userStore.menus" :key="m.id">
            <el-sub-menu v-if="m.menuType === 'M' && m.children && m.children.length" :index="m.path">
              <template #title>
                <el-icon><component :is="m.icon || 'Menu'" /></el-icon>
                <span>{{ m.menuName }}</span>
              </template>
              <el-menu-item
                v-for="c in m.children"
                :key="c.id"
                :index="joinPath(m.path, c.path)"
              >
                {{ c.menuName }}
              </el-menu-item>
            </el-sub-menu>
            <el-menu-item v-else-if="m.menuType === 'C'" :index="joinPath('', m.path)">
              <el-icon><component :is="m.icon || 'Menu'" /></el-icon>
              <span>{{ m.menuName }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </el-scrollbar>

      <div class="aside-bottom">
        <div class="support-card">
          <div class="support-icon"><el-icon><QuestionFilled /></el-icon></div>
          <div><strong>需要帮助？</strong><span>联系平台管理员获取支持</span></div>
        </div>
        <el-dropdown @command="onCommand">
          <div class="account-card">
            <el-avatar :size="36" class="account-avatar">{{ avatarText }}</el-avatar>
            <div class="account-copy">
              <strong>{{ userStore.user.nickname || userStore.user.username || '当前用户' }}</strong>
              <span>{{ userStore.isAdmin ? '系统管理员' : (userStore.roles[0] || '平台用户') }}</span>
            </div>
            <el-icon class="account-more"><MoreFilled /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">账号：{{ userStore.user.username }}</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-aside>

    <el-container class="content-shell">
      <el-header class="header">
        <div class="header-left">
          <div class="breadcrumb"><span>工作台</span><i>/</i><strong>{{ currentTitle }}</strong></div>
          <div class="header-context">中建装饰公司 · 智慧驾驶舱工作空间</div>
        </div>
        <div class="right">
          <div class="header-chip">
            <el-icon><OfficeBuilding /></el-icon>
            <span>{{ userStore.user.deptName || '未分配部门' }}</span>
          </div>
          <div class="header-chip role-chip">
            <el-icon><Key /></el-icon>
            <span>{{ userStore.isAdmin ? '超级管理员' : (userStore.roles[0] || '无角色') }}</span>
          </div>
          <el-tooltip content="账号菜单" placement="bottom">
            <el-dropdown @command="onCommand">
              <button class="header-avatar" type="button">{{ avatarText }}<el-icon><ArrowDown /></el-icon></button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">当前账号：{{ userStore.user.username }}</el-dropdown-item>
                  <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-tooltip>
        </div>
      </el-header>

      <el-main class="main">
        <router-view v-slot="{ Component }">
          <keep-alive :max="6">
            <component :is="Component" :key="route.fullPath" />
          </keep-alive>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import { joinPath } from '@/utils/path'
import { resetRouter } from '@/router'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => {
  const { title, moduleTitle } = route.meta
  return moduleTitle && moduleTitle !== title ? `${moduleTitle} / ${title}` : (title || '数据总览')
})
const avatarText = computed(() => (userStore.user.nickname || userStore.user.username || '中').slice(0, 1))

const onCommand = async (cmd) => {
  if (cmd === 'profile') {
    ElMessage.info(`当前账号：${userStore.user.username || '-'}`)
    return
  }
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确认退出登录？', '提示', { type: 'warning' })
    await userStore.logout()
    resetRouter()
    ElMessage.success('已退出')
    window.location.href = '/login'
  }
}
</script>

<style scoped>
.layout { min-height: 100vh; background: transparent; }
.aside {
  position: sticky;
  top: 0;
  height: 100vh;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 22px 14px 14px;
  background: linear-gradient(180deg, rgba(7, 25, 49, .98), rgba(5, 19, 38, .98));
  border-right: 1px solid rgba(134, 185, 239, .12);
  box-shadow: 16px 0 44px rgba(0, 8, 20, .14);
  z-index: 2;
}
.brand { display: flex; align-items: center; gap: 11px; padding: 0 9px 23px; }
.brand-mark {
  display: grid; place-items: center; width: 40px; height: 40px; border-radius: 13px;
  color: #fff; font-size: 17px; font-weight: 800;
  background: linear-gradient(145deg, #318ff2, #0756b7);
  box-shadow: 0 8px 22px rgba(12, 114, 232, .32), inset 0 1px rgba(255,255,255,.32);
}
.brand-copy strong, .brand-copy span, .workspace-copy strong, .workspace-copy span,
.account-copy strong, .account-copy span { display: block; }
.brand-copy strong { color: #f4f8ff; font-size: 11px; letter-spacing: 0; white-space: nowrap; }
.brand-copy span { margin-top: 4px; color: #6785a8; font-size: 8px; letter-spacing: 1.3px; }
.workspace-switch {
  display: flex; align-items: center; gap: 10px; margin: 0 2px 24px; padding: 11px;
  border: 1px solid rgba(139, 184, 230, .16); border-radius: 13px;
  background: linear-gradient(130deg, rgba(255,255,255,.07), rgba(255,255,255,.025));
}
.workspace-mark { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: rgba(43, 139, 239, .18); color: #8bcaff; font-weight: 700; }
.workspace-copy { min-width: 0; }
.workspace-copy strong { color: #e8f2ff; font-size: 11px; font-weight: 600; }
.workspace-copy span { overflow: hidden; margin-top: 3px; color: #7f9aba; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.workspace-chevron { margin-left: auto; color: #7d9cbd; font-size: 12px; }
.nav-caption { padding: 0 12px 8px; color: #6280a1; font-size: 9px; letter-spacing: 1.4px; text-transform: uppercase; }
.nav-scroll { flex: 1; min-height: 0; }
.menu { border-right: none; background: transparent; }
.menu :deep(.el-menu-item), .menu :deep(.el-sub-menu__title) {
  height: 42px; margin: 3px 0; padding: 0 12px !important; border-radius: 10px;
  color: #9db4ce; font-size: 12px; transition: .18s ease;
}
.menu :deep(.el-menu-item .el-icon), .menu :deep(.el-sub-menu__title .el-icon) { color: #7194b8; font-size: 15px; }
.menu :deep(.el-menu-item:hover), .menu :deep(.el-sub-menu__title:hover) { background: rgba(255,255,255,.055); color: #f3f8ff; }
.menu :deep(.el-menu-item.is-active) {
  color: #eff7ff; background: linear-gradient(100deg, rgba(24, 126, 232, .3), rgba(19, 95, 179, .1));
  box-shadow: inset 2px 0 #3aa5ff, inset 0 0 0 1px rgba(73, 163, 244, .1);
}
.menu :deep(.el-menu-item.is-active .el-icon) { color: #65bdff; }
.menu :deep(.el-sub-menu .el-menu) { background: transparent; }
.menu :deep(.el-sub-menu .el-menu-item) { min-width: 0; padding-left: 44px !important; font-size: 11px; }
.aside-bottom { padding-top: 18px; }
.support-card { display: flex; align-items: center; gap: 9px; margin: 0 2px 12px; padding: 11px; border-radius: 12px; border: 1px solid rgba(139,184,230,.13); background: linear-gradient(130deg, rgba(20,65,108,.48), rgba(15,37,65,.5)); }
.support-icon { display: grid; place-items: center; flex: 0 0 28px; height: 28px; border-radius: 9px; color: #78c5ff; background: rgba(35,139,235,.17); }
.support-card strong, .support-card span { display: block; }
.support-card strong { color: #dbeaff; font-size: 10px; font-weight: 600; }
.support-card span { margin-top: 3px; color: #7894b3; font-size: 9px; }
.account-card { display: flex; width: 100%; align-items: center; gap: 9px; padding: 8px 7px; border-radius: 11px; cursor: pointer; outline: none; transition: .18s; }
.account-card:hover { background: rgba(255,255,255,.055); }
.account-avatar { color: #f4f8ff; background: linear-gradient(145deg, #547da7, #274669); font-weight: 700; }
.account-copy { min-width: 0; }
.account-copy strong { overflow: hidden; color: #e7f0fc; font-size: 10px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.account-copy span { margin-top: 3px; color: #7993b0; font-size: 9px; }
.account-more { margin-left: auto; color: #7e9aba; }
.content-shell { min-width: 0; }
.header {
  position: sticky; top: 0; z-index: 1; display: flex; align-items: center; justify-content: space-between;
  height: 76px; padding: 0 clamp(20px, 3vw, 42px); border-bottom: 1px solid rgba(137, 179, 224, .12);
  background: rgba(7, 24, 46, .72); backdrop-filter: blur(22px);
}
.breadcrumb { display: flex; align-items: center; gap: 10px; color: #819bb9; font-size: 11px; }
.breadcrumb i { color: #496786; font-style: normal; }
.breadcrumb strong { color: #e6f0fc; font-weight: 600; }
.header-context { margin-top: 5px; color: #627f9e; font-size: 9px; letter-spacing: .15px; }
.right { display: flex; align-items: center; gap: 9px; }
.header-chip { display: flex; align-items: center; gap: 7px; padding: 8px 10px; border: 1px solid rgba(137,179,224,.14); border-radius: 9px; color: #a9c0da; background: rgba(255,255,255,.035); font-size: 10px; }
.header-chip .el-icon { color: #61b6f9; }
.header-avatar { display: flex; align-items: center; gap: 7px; margin-left: 2px; padding: 7px 9px; border: 1px solid rgba(137,179,224,.18); border-radius: 10px; color: #dceaff; background: rgba(255,255,255,.06); cursor: pointer; font: inherit; font-size: 10px; }
.header-avatar .el-icon { color: #84a2c1; }
.main { width: 100%; max-width: 1600px; margin: 0 auto; padding: 27px clamp(20px, 3vw, 42px) 42px; overflow: visible; }
@media (max-width: 900px) {
  .aside { width: 214px !important; }
  .role-chip { display: none; }
}
@media (max-width: 640px) {
  .aside { width: 64px !important; padding: 14px 7px; }
  .brand { justify-content: center; padding: 0 0 19px; }
  .brand-mark { width: 38px; height: 38px; }
  .brand-copy, .workspace-switch, .nav-caption, .menu :deep(.el-menu-item span),
  .menu :deep(.el-sub-menu__title span), .menu :deep(.el-sub-menu__icon-arrow), .aside-bottom { display: none; }
  .menu :deep(.el-menu-item), .menu :deep(.el-sub-menu__title) { justify-content: center; padding: 0 !important; }
  .menu :deep(.el-menu-item .el-icon), .menu :deep(.el-sub-menu__title .el-icon) { margin: 0; }
  .header { height: 64px; padding: 0 14px; }
  .header-context, .header-chip { display: none; }
  .main { padding: 19px 13px 30px; }
}
</style>

<style>
html:fullscreen .aside { display: none; }
html:fullscreen .content-shell { width: 100%; }
</style>
