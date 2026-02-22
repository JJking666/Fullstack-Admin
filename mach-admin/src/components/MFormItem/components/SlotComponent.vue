<script setup lang="ts">
defineProps<{
  name: string;
  formData: Record<string, any>;
  item: any;
}>();
</script>

<template>
  <slot :name="name" :formData="formData" :item="item">
    <div class="slot-fallback">
      {{ JSON.stringify(item) }}
    </div>
  </slot>
</template>

<style scoped></style>