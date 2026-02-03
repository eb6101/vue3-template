<script setup> 
import { onMounted } from 'vue'
import { getUserInfo } from '@/api/ai'

onMounted(() => {
    const r = getUserInfo();
    console.log(r);
})


</script>


<template>
    <div>
        <h1>你好</h1>
    </div>
</template>