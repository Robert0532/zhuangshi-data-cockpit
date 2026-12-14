<template><CockpitDashboard v-bind="config" /></template>
<script setup>
import CockpitDashboard from './components/CockpitDashboard.vue'
import { marketConfig } from './cockpit-data'
const config = marketConfig
</script>
