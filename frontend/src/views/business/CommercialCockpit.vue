<template><CockpitDashboard v-bind="config" /></template>
<script setup>
import CockpitDashboard from './components/CockpitDashboard.vue'
import { commercialConfig } from './cockpit-data'
const config = commercialConfig
</script>
