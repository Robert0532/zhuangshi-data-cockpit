<template>
  <div class="dashboard">
    <section class="welcome-row">
      <div>
        <div class="eyebrow">CONSTRUCTION DATA HUB <span>·</span> {{ today }}</div>
        <h1>{{ greeting }}，{{ userStore.user.nickname || userStore.user.username || '用户' }} <span class="wave">✦</span></h1>
        <p>欢迎回到公司智慧工作台。你的页面与数据权限由当前账号角色控制。</p>
      </div>
      <div class="welcome-badge"><span class="live-dot"></span> 权限状态正常</div>
    </section>

    <section class="summary-grid">
      <article class="glass-card summary-card">
        <div class="summary-head"><span>当前账号</span><span class="summary-icon blue">♙</span></div>
        <strong class="summary-value account-value">{{ userStore.user.username || '—' }}</strong>
        <span class="summary-note">{{ userStore.user.deptName || '未分配部门' }}</span>
      </article>
      <article class="glass-card summary-card">
        <div class="summary-head"><span>已分配角色</span><span class="summary-icon cyan">◇</span></div>
        <strong class="summary-value">{{ userStore.roles.length }}</strong>
        <span class="summary-note">{{ userStore.roles.join(' / ') || '暂无角色配置' }}</span>
      </article>
      <article class="glass-card summary-card">
        <div class="summary-head"><span>权限标识</span><span class="summary-icon violet">⌘</span></div>
        <strong class="summary-value">{{ permissionCount }}</strong>
        <span class="summary-note">按接口与按钮权限实时控制</span>
      </article>
      <article class="glass-card summary-card">
        <div class="summary-head"><span>可见功能菜单</span><span class="summary-icon green">▦</span></div>
        <strong class="summary-value">{{ menuCount }}</strong>
        <span class="summary-note">仅展示当前账号可访问的功能</span>
      </article>
    </section>

    <section class="content-grid">
      <article class="glass-card access-card">
        <div class="section-head">
          <div><h2>常用功能入口</h2><p>根据你的菜单权限动态生成</p></div>
          <span class="secure-label"><span class="live-dot"></span> 已授权</span>
        </div>
        <div v-if="shortcuts.length" class="shortcut-grid">
          <button
            v-for="item in shortcuts"
            :key="item.route"
            class="shortcut"
            type="button"
            @click="router.push(item.route)"
          >
            <span class="shortcut-icon"><el-icon><component :is="item.icon || 'Menu'" /></el-icon></span>
            <span class="shortcut-copy"><strong>{{ item.name }}</strong><small>{{ item.group || '工作台功能' }}</small></span>
            <span class="shortcut-arrow">↗</span>
          </button>
        </div>
        <el-empty v-else :image-size="52" description="当前账号暂无可用功能菜单" />
      </article>

      <article class="glass-card permissions-card">
        <div class="section-head">
          <div><h2>权限分布</h2><p>按当前登录信息中的权限标识统计</p></div>
          <span class="count-pill">{{ permissionCount }} 项</span>
        </div>
        <div v-if="permissionGroups.length" class="permission-list">
          <div v-for="group in permissionGroups" :key="group.key" class="permission-row">
            <div class="permission-label"><span>{{ group.label }}</span><b>{{ group.count }}</b></div>
            <div class="track"><span :style="{ width: `${group.width}%` }"></span></div>
          </div>
        </div>
        <div v-else class="empty-state"><span class="empty-mark">◇</span><strong>权限信息已加载</strong><small>当前角色没有单独的权限标识</small></div>
        <div class="scope-note">
          <span class="scope-icon">◈</span>
          <div><strong>数据访问范围</strong><p>{{ userStore.isAdmin ? '超级管理员拥有完整管理权限。' : '数据访问范围遵循当前角色的数据权限配置。' }}</p></div>
        </div>
      </article>
    </section>

    <section class="bottom-grid">
      <article class="glass-card info-card">
        <div class="info-symbol">中</div>
        <div><span class="eyebrow">SECURE WORKSPACE</span><h2>权限清晰，协同有序</h2><p>菜单访问、接口权限与数据范围由系统统一控制。若发现功能缺失，请联系管理员调整角色配置。</p></div>
      </article>
      <article class="glass-card account-card">
        <div class="section-head"><div><h2>账号概况</h2><p>当前登录会话信息</p></div><span class="account-status">在线</span></div>
        <div class="account-detail"><span>所属部门</span><strong>{{ userStore.user.deptName || '未分配' }}</strong></div>
        <div class="account-detail"><span>账号名称</span><strong>{{ userStore.user.nickname || userStore.user.username || '—' }}</strong></div>
        <div class="account-detail"><span>角色</span><strong>{{ userStore.roles.join('、') || (userStore.isAdmin ? '超级管理员' : '未分配') }}</strong></div>
      </article>
    </section>

    <footer class="footer-note">中建装饰公司智慧驾驶舱系统 <span>·</span> 安全访问由角色权限统一管理</footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const today = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const permissionCount = computed(() => userStore.perms.filter(Boolean).length)

const flattenMenus = (menus, parentPath = '', group = '') => {
  const result = []
  for (const menu of menus || []) {
    const path = menu.path || ''
    const fullPath = path.startsWith('/') ? path : `${parentPath}/${path}`.replace(/\/+/g, '/')
    if (menu.menuType === 'C' && fullPath) {
      result.push({ name: menu.menuName, route: fullPath, icon: menu.icon, group })
    } else if (menu.children?.length) {
      result.push(...flattenMenus(menu.children, fullPath, menu.menuName || group))
    }
  }
  return result
}

const allShortcuts = computed(() => flattenMenus(userStore.menus))
const shortcuts = computed(() => allShortcuts.value.slice(0, 6))
const menuCount = computed(() => allShortcuts.value.length)

const permissionGroups = computed(() => {
  const buckets = [
    { key: 'user', label: '用户管理', prefix: 'system:user:' },
    { key: 'role', label: '角色管理', prefix: 'system:role:' },
    { key: 'menu', label: '菜单管理', prefix: 'system:menu:' },
    { key: 'dept', label: '部门管理', prefix: 'system:dept:' },
    { key: 'dict', label: '字典管理', prefix: 'system:dict:' },
    { key: 'log', label: '操作日志', prefix: 'system:log:' }
  ]
  const counts = buckets.map((item) => ({ ...item, count: userStore.perms.filter((perm) => perm?.startsWith(item.prefix)).length }))
  const max = Math.max(...counts.map((item) => item.count), 1)
  return counts.filter((item) => item.count > 0).map((item) => ({ ...item, width: Math.max((item.count / max) * 100, 8) }))
})
</script>

<style scoped>
.dashboard { --blue: #1684f3; --line: rgba(136, 186, 237, .16); color: #edf5ff; }
.welcome-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 21px; }
.eyebrow { color: #65b8f5; font-size: 9px; font-weight: 600; letter-spacing: 1.6px; }
.eyebrow span { color: #547494; padding: 0 4px; }
h1 { margin: 9px 0 7px; color: #f3f8ff; font-size: clamp(22px, 2.2vw, 30px); font-weight: 600; letter-spacing: -.65px; }
.wave { display: inline-block; margin-left: 4px; color: #61bbfb; font-size: 18px; }
.welcome-row p { margin: 0; color: #91abc8; font-size: 11px; }
.welcome-badge, .secure-label { display: inline-flex; align-items: center; gap: 7px; padding: 8px 11px; border: 1px solid rgba(89, 204, 165, .18); border-radius: 20px; color: #95d9c3; background: rgba(52, 183, 134, .08); font-size: 9px; white-space: nowrap; }
.live-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #55d4a2; box-shadow: 0 0 8px rgba(85,212,162,.62); }
.summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; margin-bottom: 14px; }
.glass-card { border: 1px solid var(--line); border-radius: 15px; background: linear-gradient(140deg, rgba(17, 43, 75, .8), rgba(10, 29, 54, .83)); box-shadow: 0 13px 34px rgba(0, 9, 23, .22), inset 0 1px rgba(255,255,255,.045); backdrop-filter: blur(18px); }
.summary-card { position: relative; min-width: 0; overflow: hidden; padding: 15px 16px 14px; }
.summary-card::after { position: absolute; top: -34px; right: -28px; width: 84px; height: 84px; border-radius: 50%; background: rgba(28, 128, 230, .075); content: ''; }
.summary-head { display: flex; justify-content: space-between; align-items: center; color: #a0b7d0; font-size: 10px; }
.summary-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; font-size: 13px; }
.summary-icon.blue { color: #71c2ff; background: rgba(38,144,243,.15); }
.summary-icon.cyan { color: #6bd8ea; background: rgba(58,192,208,.14); }
.summary-icon.violet { color: #aba9ff; background: rgba(135,123,255,.14); }
.summary-icon.green { color: #67d9ad; background: rgba(59,193,135,.14); }
.summary-value { display: block; overflow: hidden; margin-top: 12px; color: #f2f7ff; font-size: 24px; font-weight: 600; letter-spacing: -.5px; text-overflow: ellipsis; white-space: nowrap; }
.account-value { font-size: 17px; }
.summary-note { display: block; overflow: hidden; margin-top: 6px; color: #809ab8; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.content-grid { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(280px, .8fr); gap: 14px; margin-bottom: 14px; }
.access-card, .permissions-card, .account-card { min-width: 0; padding: 17px 18px; }
.section-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 14px; }
.section-head h2 { margin: 0; color: #eaf3ff; font-size: 12px; font-weight: 600; }
.section-head p { margin: 5px 0 0; color: #7f9aba; font-size: 9px; }
.shortcut-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.shortcut { display: flex; align-items: center; min-width: 0; gap: 9px; padding: 11px 10px; border: 1px solid rgba(133, 180, 227, .12); border-radius: 11px; color: inherit; text-align: left; background: rgba(255,255,255,.025); cursor: pointer; transition: .18s ease; }
.shortcut:hover { transform: translateY(-1px); border-color: rgba(62, 160, 247, .42); background: rgba(35, 119, 203, .1); }
.shortcut-icon { display: grid; place-items: center; flex: 0 0 31px; width: 31px; height: 31px; border-radius: 9px; color: #77c5ff; background: rgba(42, 137, 225, .15); font-size: 12px; }
.shortcut-copy { min-width: 0; flex: 1; }
.shortcut-copy strong, .shortcut-copy small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.shortcut-copy strong { color: #dceaff; font-size: 10px; font-weight: 600; }
.shortcut-copy small { margin-top: 4px; color: #718ba8; font-size: 8px; }
.shortcut-arrow { color: #6385a7; font-size: 11px; }
.count-pill { padding: 5px 8px; border: 1px solid rgba(99, 170, 235, .18); border-radius: 20px; color: #8dc7f7; background: rgba(43, 134, 214, .1); font-size: 9px; white-space: nowrap; }
.permission-list { display: grid; gap: 11px; }
.permission-label { display: flex; justify-content: space-between; margin-bottom: 5px; color: #9ab1cb; font-size: 9px; }
.permission-label b { color: #d6e7fa; font-size: 9px; font-weight: 600; }
.track { height: 5px; overflow: hidden; border-radius: 10px; background: rgba(255,255,255,.07); }
.track span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #1477df, #46baf3); box-shadow: 0 0 9px rgba(35,146,237,.28); }
.empty-state { display: grid; justify-items: center; gap: 5px; padding: 8px 0 13px; color: #c1d2e5; font-size: 10px; }
.empty-mark { color: #6fbffd; font-size: 23px; }
.empty-state small { color: #748eac; font-size: 9px; }
.scope-note { display: flex; gap: 9px; align-items: flex-start; margin-top: 14px; padding: 10px; border: 1px solid rgba(108, 157, 209, .12); border-radius: 10px; background: rgba(255,255,255,.026); }
.scope-icon { color: #65c1ff; font-size: 14px; }
.scope-note strong { display: block; color: #c9ddf2; font-size: 9px; }
.scope-note p { margin: 4px 0 0; color: #7f9ab7; font-size: 8px; line-height: 1.5; }
.bottom-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(280px, .85fr); gap: 14px; }
.info-card { display: flex; align-items: flex-start; gap: 13px; padding: 17px; }
.info-symbol { display: grid; place-items: center; flex: 0 0 37px; width: 37px; height: 37px; border: 1px solid rgba(98, 182, 250, .25); border-radius: 12px; color: #91d0ff; background: linear-gradient(145deg, rgba(48, 143, 235, .28), rgba(20, 78, 139, .2)); font-size: 14px; font-weight: 700; }
.info-card .eyebrow { display: block; margin-top: 1px; font-size: 8px; }
.info-card h2 { margin: 6px 0 5px; color: #e4effd; font-size: 12px; font-weight: 600; }
.info-card p { max-width: 510px; margin: 0; color: #819bb9; font-size: 9px; line-height: 1.65; }
.account-card { padding: 17px 18px 12px; }
.account-card .section-head { margin-bottom: 8px; }
.account-status { padding: 4px 8px; border-radius: 20px; color: #75d9b1; background: rgba(49,189,133,.12); font-size: 8px; }
.account-detail { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid rgba(140, 180, 222, .09); color: #819bb9; font-size: 9px; }
.account-detail strong { overflow: hidden; color: #cbdcf0; font-size: 9px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.footer-note { padding-top: 17px; color: #587493; text-align: center; font-size: 8px; letter-spacing: .2px; }
.footer-note span { padding: 0 4px; color: #3d5d7b; }
:deep(.el-empty__description p) { color: #819bb9; font-size: 10px; }
:deep(.el-empty) { padding: 5px 0; }
@media (max-width: 1080px) { .content-grid, .bottom-grid { grid-template-columns: 1fr; } }
@media (max-width: 800px) { .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) {
  .welcome-row { align-items: flex-start; }
  .welcome-badge { display: none; }
  .summary-grid { gap: 9px; }
  .summary-card { padding: 12px; }
  .summary-value { font-size: 20px; }
  .account-value { font-size: 15px; }
  .shortcut-grid { grid-template-columns: 1fr; }
  .access-card, .permissions-card, .account-card { padding: 14px; }
}
</style>
