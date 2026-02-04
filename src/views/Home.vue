<script lang="ts" setup>
import { onMounted, ref, watch } from 'vue'
import { getUserInfo } from '@/api/ai'
import axios from 'axios'
import ChatContainer from '../components/ChatContainer.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadProps, UploadUserFile } from 'element-plus';
import * as echarts from 'echarts'

const xData = ref<string[]>([
    '10:00',
    '10:05',
    '10:10',
    '10:15',
    '10:20',
    '10:25',
])

// Y 轴数据（数值）
const yData = ref<number[]>([
    12,
    18,
    15,
    23,
    20,
    28,
])

// xData.value = res.data.x
// yData.value = res.data.y

const chartRef = ref<HTMLDivElement>()
let chart: echarts.ECharts

const request_addr = `http://192.168.3.105:9002`;

// 上传文件到知识库
const upload_url = request_addr + '/aiContorller/upload';

// 获取知识库文件列表
const get_info = request_addr + `/aiContorller/doc-list`;

// 删除知识库文件
const delete_url = request_addr + '/aiContorller/delete';


const fileList = ref<UploadUserFile[]>([]);

const handleRemove: UploadProps['onRemove'] = (file, uploadFiles) => {
    console.log(file, uploadFiles)
}

const handlePreview: UploadProps['onPreview'] = (uploadFile) => {
    console.log(uploadFile)
}

const handleUploadSuccess = () => {
    ElMessage.success('上传成功')
    getFileList() // 重新拉取文件列表
}

const handleUploadError = () => {
    ElMessage.error('上传失败')
}

/**
 * 获取知识库文件列表
 */
const getFileList = () => {
    axios.get(get_info).then((res) => {
        const list = res.data.data || []

        fileList.value = list.map((item: any) => {
            const uploadFile = item.data_source_detail_dict?.upload_file

            return {
                id: item.id,
                name: uploadFile?.name ?? '',
                extension: uploadFile?.extension ?? '',
                size: uploadFile?.size ?? 0,
            }
        })
    })
        .catch((err) => {
            console.log(err);
        })

}

/**
 * 删除知识库文件方法
 * @param row 
 */
const handleDelete = (row: UploadUserFile) => {
    console.log(row.id);
    axios.get(delete_url, { params: { docId: row.id } }).then((res) => {
        console.log(res);
        getFileList() // 重新拉取文件列表
        ElMessage.success('删除成功');
    })
        .catch((err) => {
            console.log(err);
            ElMessage.error('删除失败');
        })
}

/**
 * 获取图标数据并渲染
 */
const getChartData = () => {
    // axios.get('/api/chart').then(res => {
    //     xData.value = res.data.xAxis
    //     yData.value = res.data.series
    // })
}

/**
 * 渲染图表
 */
const renderChart = () => {
    const option: echarts.EChartsOption = {
        grid: {
            left: '4%',
            right: '4%',
            top: '12%',
            bottom: '10%',
            containLabel: true,
        },

        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255,255,255,0.9)',
            borderColor: '#409eff',
            borderWidth: 1,
            textStyle: {
                color: '#333',
            },
        },

        xAxis: {
            type: 'category',
            data: xData.value,
            boundaryGap: false,
            axisLine: {
                lineStyle: {
                    color: '#c6d8ff',
                },
            },
            axisTick: { show: false },
            axisLabel: {
                color: '#666',
            },
        },

        yAxis: {
            type: 'value',
            axisLine: { show: false },
            splitLine: {
                lineStyle: {
                    color: 'rgba(64,158,255,0.15)',
                    type: 'dashed',
                },
            },
            axisLabel: {
                color: '#666',
            },
        },

        series: [
            {
                name: '示例数据',
                type: 'line',
                data: yData.value,

                smooth: true,
                symbol: 'circle',
                symbolSize: 6,

                lineStyle: {
                    width: 3,
                    color: '#409eff',
                },

                itemStyle: {
                    color: '#409eff',
                },

                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(64,158,255,0.35)' },
                        { offset: 1, color: 'rgba(64,158,255,0.05)' },
                    ]),
                },
            },
        ],
    }

    chart.setOption(option)
    window.onresize = () => {
        chart.resize();
    }
}

watch([xData, yData], () => {
    renderChart()
})

onMounted(() => {
    getFileList(); // 拉取知识库文件列表
    chart = echarts.init(chartRef.value!)
    renderChart()
})


</script>


<template>
    <div class="container flex-col-box">
        <div class="top-group flex-row-box">
            <div class="file-box card file-card flex-col-box">

                <!-- 顶部操作栏 -->
                <div class="file-header flex-row-box">
                    <div>
                        <h3>隆基智能选矿知识库</h3>
                    </div>
                    <div>
                        <el-upload :action="upload_url" :show-file-list="false" :on-success="handleUploadSuccess"
                            :on-error="handleUploadError">
                            <el-button type="primary" size="small">
                                <el-icon>
                                    <Plus />
                                </el-icon>
                                <span>上传文件</span>
                            </el-button>
                        </el-upload>
                    </div>
                </div>

                <div class="file-table">
                    <el-table :data="fileList" style="width: 100%" size="small" :show-header="false" empty-text="暂无文件">
                        <!-- 文件名列 -->
                        <el-table-column>
                            <template #default="{ row }">
                                <div class="file-left">
                                    <el-icon class="file-icon">
                                        <Document />
                                    </el-icon>
                                    <span class="file-name" :title="row.name">
                                        {{ row.name }}
                                    </span>
                                </div>
                            </template>
                        </el-table-column>

                        <!-- 操作列 -->
                        <el-table-column width="100" align="right">
                            <template #default="{ row }">
                                <div class="file-actions">
                                    <el-tooltip content="删除">
                                        <el-button link type="danger" @click="handleDelete(row)">
                                            <el-icon>
                                                <Delete />
                                            </el-icon>
                                        </el-button>
                                    </el-tooltip>
                                </div>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>

            </div>
            <div class="chart card chart-card">
                <div ref="chartRef" class="chart-inner"></div>
            </div>
        </div>
        <ChatContainer />
    </div>
</template>

<style>
* {
    box-sizing: border-box;
    margin: 0;
}
</style>

<style src="@/assets/css/Home.css" scoped />