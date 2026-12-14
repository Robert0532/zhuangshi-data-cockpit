<template>
  <div class="login-wrap">
    <div class="login-shell">
      <section class="intro-panel">
        <div class="brand-lockup"><div class="brand-mark">建</div><div><strong>中建装饰公司智慧驾驶舱系统</strong><span>SMART COCKPIT SYSTEM</span></div></div>
        <div class="intro-copy">
          <span class="eyebrow">SECURE · CONNECTED · INSIGHTFUL</span>
          <h1>让数据<br>连接每一份专业力量</h1>
          <p>统一管理平台账号、组织与访问权限，<br>为公司数据协同提供可信基础。</p>
        </div>
        <div class="intro-footer"><span class="pulse"></span> 统一身份认证与权限管理 <i></i> 智慧驾驶舱工作空间</div>
        <div class="orb orb-one"></div><div class="orb orb-two"></div>
      </section>

      <section class="form-panel">
        <div class="login-box">
          <div class="form-heading"><span>WELCOME BACK</span><h2>登录工作台</h2><p>使用你的平台账号继续访问</p></div>
          <el-form ref="formRef" :model="form" :rules="rules" size="large" @keyup.enter="submit">
            <el-form-item prop="username">
              <label class="field-label">账号</label>
              <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" autocomplete="username" />
            </el-form-item>
            <el-form-item prop="password">
              <label class="field-label">密码</label>
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请输入密码"
                show-password
                :prefix-icon="Lock"
                autocomplete="current-password"
              />
            </el-form-item>
            <el-button type="primary" class="submit" :loading="loading" @click="submit">登录平台 <span>→</span></el-button>
          </el-form>
          <div class="form-note"><el-icon><Lock /></el-icon> 登录后可访问的模块由账号角色权限决定</div>
        </div>
      </section>
    </div>
    <div class="page-foot">中建装饰公司智慧驾驶舱系统 <span>·</span> 安全访问与权限管理</div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref()
const loading = ref(false)
const form = reactive({ username: 'admin', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const submit = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    await userStore.login(form)
    ElMessage.success('登录成功')
    const redirect = route.query.redirect ? decodeURIComponent(route.query.redirect) : '/'
    router.replace(redirect)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrap { position: relative; display: grid; place-items: center; min-height: 100vh; padding: 30px; overflow: hidden; }
.login-wrap::before { position: absolute; inset: 0; background-image: linear-gradient(rgba(137,188,237,.026) 1px, transparent 1px), linear-gradient(90deg, rgba(137,188,237,.026) 1px, transparent 1px); background-size: 46px 46px; content: ''; mask-image: radial-gradient(ellipse at 50% 40%, #000, transparent 78%); }
.login-shell { position: relative; display: grid; grid-template-columns: 1.08fr .92fr; width: min(980px, 100%); min-height: 560px; overflow: hidden; border: 1px solid rgba(139,184,230,.2); border-radius: 23px; background: rgba(9, 28, 51, .72); box-shadow: 0 30px 90px rgba(0,0,0,.37), inset 0 1px rgba(255,255,255,.07); backdrop-filter: blur(24px); }
.intro-panel { position: relative; display: flex; flex-direction: column; justify-content: space-between; padding: 34px 38px; overflow: hidden; background: radial-gradient(ellipse at 76% 63%, rgba(23,128,225,.3), transparent 46%), linear-gradient(150deg, rgba(19,58,98,.74), rgba(7,28,53,.8)); }
.intro-panel::after { position: absolute; right: -110px; bottom: -210px; width: 460px; height: 460px; border: 1px solid rgba(126,199,255,.13); border-radius: 50%; box-shadow: 0 0 0 32px rgba(126,199,255,.025), 0 0 0 72px rgba(126,199,255,.018); content: ''; }
.brand-lockup { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; }
.brand-mark { display: grid; place-items: center; width: 43px; height: 43px; border-radius: 14px; color: #fff; background: linear-gradient(145deg, #318ff2, #0756b7); box-shadow: 0 9px 23px rgba(12,114,232,.32), inset 0 1px rgba(255,255,255,.32); font-size: 18px; font-weight: 800; }
.brand-lockup strong, .brand-lockup span { display: block; }
.brand-lockup strong { color: #f2f7ff; font-size: 14px; }
.brand-lockup span { margin-top: 4px; color: #7ea1c5; font-size: 8px; letter-spacing: 1.5px; }
.intro-copy { position: relative; z-index: 1; margin: auto 0; padding: 64px 0 52px; }
.eyebrow { color: #77c3fc; font-size: 9px; font-weight: 600; letter-spacing: 1.7px; }
.intro-copy h1 { margin: 17px 0 13px; color: #f2f8ff; font-size: clamp(30px, 4vw, 43px); font-weight: 600; line-height: 1.3; letter-spacing: -1.5px; }
.intro-copy p { margin: 0; color: #a5bdd8; font-size: 12px; line-height: 1.9; }
.intro-footer { position: relative; z-index: 1; display: flex; align-items: center; gap: 9px; color: #85a4c5; font-size: 9px; }
.intro-footer i { width: 3px; height: 3px; border-radius: 50%; background: #4e7ba6; }
.pulse { width: 6px; height: 6px; border-radius: 50%; background: #4bcaa0; box-shadow: 0 0 10px #4bcaa088; }
.orb { position: absolute; border: 1px solid rgba(119,190,250,.15); border-radius: 50%; pointer-events: none; }
.orb-one { right: 34px; top: 130px; width: 48px; height: 48px; box-shadow: 0 0 28px rgba(49,145,231,.14); }
.orb-two { right: 91px; bottom: 148px; width: 16px; height: 16px; background: rgba(63,169,245,.12); }
.form-panel { display: grid; place-items: center; padding: 42px 42px; background: rgba(7, 21, 40, .52); }
.login-box { width: min(340px, 100%); }
.form-heading { margin-bottom: 27px; }
.form-heading > span { color: #64b6f3; font-size: 8px; font-weight: 600; letter-spacing: 1.8px; }
.form-heading h2 { margin: 9px 0 6px; color: #f2f7ff; font-size: 23px; font-weight: 600; }
.form-heading p { margin: 0; color: #829bb8; font-size: 11px; }
.login-box :deep(.el-form-item) { display: block; margin-bottom: 18px; }
.login-box :deep(.el-form-item__content) { display: block; }
.field-label { display: block; margin-bottom: 8px; color: #b3c8df; font-size: 10px; }
.login-box :deep(.el-input__wrapper) { min-height: 43px; border-radius: 10px; background: rgba(3,15,30,.58) !important; box-shadow: 0 0 0 1px rgba(126,173,218,.18) inset !important; }
.login-box :deep(.el-input__wrapper:hover), .login-box :deep(.el-input__wrapper.is-focus) { box-shadow: 0 0 0 1px rgba(64,157,240,.62) inset !important; }
.login-box :deep(.el-input__inner) { color: #eaf4ff; font-size: 11px; }
.login-box :deep(.el-input__inner::placeholder) { color: #647e9a; }
.login-box :deep(.el-input__prefix-inner) { color: #6b95bd; }
.submit { display: flex; justify-content: center; align-items: center; gap: 13px; width: 100%; height: 44px; margin-top: 5px; border: 0; border-radius: 10px; background: linear-gradient(105deg, #1888f1, #1268cb); box-shadow: 0 9px 22px rgba(17,112,205,.25); font-size: 11px; font-weight: 600; }
.submit:hover { background: linear-gradient(105deg, #319af8, #1b79dc); }
.submit span { font-size: 15px; }
.form-note { display: flex; align-items: center; gap: 6px; margin-top: 18px; color: #718aa6; font-size: 9px; }
.form-note :deep(.el-icon) { color: #65aee6; }
.page-foot { position: absolute; bottom: 15px; color: #5b7694; font-size: 8px; letter-spacing: .4px; }
.page-foot span { padding: 0 5px; color: #3d5d7c; }
@media (max-width: 760px) { .login-wrap { padding: 16px; } .login-shell { grid-template-columns: 1fr; min-height: 0; max-width: 460px; } .intro-panel { min-height: 250px; padding: 24px; } .intro-copy { padding: 29px 0 27px; } .intro-copy h1 { font-size: 30px; } .intro-footer { display: none; } .form-panel { padding: 32px 24px 34px; } }
@media (max-width: 400px) { .login-wrap { padding: 10px; } .intro-panel { min-height: 218px; padding: 20px; } .intro-copy { padding: 21px 0 8px; } .intro-copy h1 { font-size: 26px; } .form-panel { padding: 28px 20px; } }
</style>
