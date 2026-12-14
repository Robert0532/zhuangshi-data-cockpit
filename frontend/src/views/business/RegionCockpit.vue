<template><CockpitDashboard v-bind="config" v-model:region="region" /></template>
<script setup>
import { computed, ref } from 'vue'
import CockpitDashboard from './components/CockpitDashboard.vue'
import { buildRegionConfig } from './cockpit-data'
const region = ref('全国')
const config = computed(() => buildRegionConfig(region.value))
</script>
