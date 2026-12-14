<template><CockpitDashboard v-bind="config" /></template>
<script setup>
import CockpitDashboard from './components/CockpitDashboard.vue'
import { designConfig } from './cockpit-data'
const config = designConfig
</script>
