<template><CockpitDashboard v-bind="config" /></template>
<script setup>
import CockpitDashboard from './components/CockpitDashboard.vue'
import { deliveryConfig } from './cockpit-data'
const config = deliveryConfig
</script>
