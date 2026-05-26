---
tags: [大数据, Spark, 批处理, 计算引擎]
category: 技术理论
status: 已完成
---

## Spark 理论

### 介绍

大数据分布式计算引擎，常用于离线数仓（配合 [[Hive]]）、ETL 和机器学习。对比 [[Flink理论|Flink]]：Spark 侧重批处理，Flink 侧重流处理。详见 [[大数据组件对比]]。

基于内存（中间结果尽量不落地，只要没有shuffle就不落地）

### 对比

mapreduce 每次中间结果落磁盘，而spark保证中间结果尽可能不落磁盘，最大化利用内存。

### 基础

一次提交就是一个任务application，每次action算子是一个job，每次shuffle产生一个stage（每个stage尽可能包含多个窄依赖），每个stage包含多个task（根据并行度划分）

RDD 弹性分布式数据集 ：基于分布式数据集抽象的对象，每个rdd分为多个分区，每个分区可以分布在不同节点上进行并行计算。

#### RDD执行过程

rdd从外部数据源读取出来，经过一系列转换算子操作，最后由action算子输出，他是惰性调用的，转换操作不做计算，action算子才做计算

#### 转换算子和行动算子

转换算子：map、filter、flatMap、reduceByKey、union、join、sort、

行动算子：count、collect、reduce、save

#### 宽依赖和窄依赖

窄依赖：父rdd流向单个子rdd：map、filter 不需要shuflle

宽依赖：父rdd流向多个子rdd：reduceByKey、sortByKey 需要shuffle,会产生一个新的stage

#### Spark 架构分层是怎样的

调度平台 ->spark submit -> driver 进程（dag、stage、task） -> 多个excutor节点 -> 输出

一个 Spark 应用 = 1 个 Driver + N 个 Executor

生产环境一般用 **YARN Cluster 模式**：Driver 跑在 YARN 容器里，更稳定。

#### Driver 核心职责 是什么？

负责解析用户的代码或sql，将其解析成执行计划，分成多个stage或者task，然后向yarn申请excutor资源分发任务，分发给excutor节点去执行

两种部署模式，一种是yarn cluster集群模式，一种是客户端模式，一般生产用集群模式，比较稳定

#### 为什么生产不用 Client 模式？

因为client模式下driver是在调度平台那个节点下运行的，而不是yarn集群， 如果这个节点挂了，会导致所有任务失败。

集群模式则是yarn统一管理的节点，运行更加稳定

而且本身调度平台也运行和driver一起会发生资源抢占

而且client模式的日志只保留在机器本地，如果故障了日志可能丢失，Cluster 模式可通过yarn logs查看。

#### Driver 内存设置多少合适？

主要看元数据量，比如task数量，广播变量大小、gc情况判断

先简单经验判断比如比较小的100个Task以内，2c4g就够了，1000个Task的多表jion的4c8g，1w个Task 8c16g

先按经验评估最小的初始化，然后跑起来看内存利用率保持在70%左右或以下，如果内存使用率长期在50%一下，可以考虑缩容

看GC日志有没有问题逐步扩容，如果full gc超过1s就要考虑加资源

广播变量会先存到driver里，所以广播变量大的话也要考虑提高dirver内存大小，一般1g的变量要最少留大于2g的内存，因为广播变量他序列化压缩的时候会和原始数据同时落到内存，一瞬间打高内存（当然平常不会去广播这么大）。JVM本身也要预留内存

（Driver 是「总仓库」，要先把 1G 的广播变量完整存起来，才能分发给所有 Executor；

Executor 是「分仓库」，从总仓库拿货后本地缓存，不用重复拿。）

#### DAG、Stage和Task

dag （有向无环图） ：一个action操作 = 1个job =1个dag ，转换操作 是懒执行 不产生dag

一个dag包含多个stage，每次shuffle都会切分一个stage，每个stage包含多个task，针对每个分区都由一个task线程去执行，task是执行的最小单元。

join、groupBy 这类产生shuffle的操作会切分stage，而fiter、map转换操作不会切分

DAG、Stage和Task的层级关系和说明

1 个 Action 操作触发 1 个 Job，每个 Job 对应 1 个完整的 DAG（有向无环图）；

转换操作是懒执行，仅定义计算逻辑，不会触发 DAG 生成和任务执行。一个 DAG 会按 Shuffle 操作切分为多个 Stage（每遇到一次 Shuffle 就生成一个新 Stage），每个 Stage 包含若干个 Task（Task 数量等于该 Stage 最终数据的 Partition 数）；

Task 是 Spark 最小的执行单元，由 Executor 上的线程执行，一个 Task 处理一个 Partition。join、groupBy 等会触发 Shuffle 的宽依赖操作会切分 Stage，而 filter、map 等无 Shuffle 的窄依赖操作不会切分 Stage，会被整合到同一个 Stage 中并行执行。

#### 广播变量太大（比如 5G），除了加 Driver 内存还有什么办法？

1. 业务侧限制过滤，减少广播量

2. Spark 的 Broadcast Join 只适合「小表广播 + 大表扫描」 ，可以改成 Shuffle Join 让两个表都分区后在 Executor 端关联； （ Spark 3.x AQE 会自动优化 ）

```sql
-- 反例：强制广播5G表（会导致Driver OOM）SELECT/*+ BROADCAST(p) */ o.*, p.name FROMorder o JOIN product p ON o.pid = p.pid;

-- 正例：关闭广播，改用Shuffle JoinSELECT/*+ NO_BROADCAST(p) */ o.*, p.name FROMorder o JOIN product p ON o.pid = p.pid;
```

一段 Spark 代码里有 filter、groupBy、join 三个转换操作，以及 show ()、write.csv () 两个 Action 操作，Driver 会生成几个 DAG？为什么？

答：转换操作是懒执行的，不会立刻计算，而是在dag内部按shuffle拆分stage，每个action会生成一个dag，这里有两个action操作，会生成2个dag

#### 什么是AQE （自适应查询执行）？

AQE 是 Spark 3.x 的核心优化特性，相比 Spark 2.x 的静态执行计划，它能在任务运行时基于实际数据统计信息（如分区大小、数据量、倾斜程度）动态调整执行计划；其核心解决小 Shuffle 分区调度开销大、广播 Join 阈值判断不准导致的 OOM、数据倾斜三大问题；该特性是 Spark 3.x 性能提升的关键，生产环境中会默认开启并根据业务场景调整阈值参数。

Spark 3.x 中 AQE 相比 Spark 2.x 的静态执行计划，核心优势是什么？

AQE 的核心优势是「执行计划动态自适应」：Spark 2.x 的静态执行计划基于预估值生成，一旦实际数据（如表大小、分区分布）与预估不符，会硬执行导致数据倾斜、Driver OOM、小分区调度开销大等问题；而 AQE 在运行时采集实际数据统计信息，动态调整 Join 策略、合并小分区、拆分倾斜分区，适配真实数据场景，大幅提升任务稳定性和执行效率。

生产环境中，开启 AQE 后，数据倾斜问题会被如何优化？

开启 AQE 后，数据倾斜优化分三步：① 运行时检测 Shuffle 分区大小，判断是否超过倾斜阈值（默认 2 倍平均分区大小，可通过`skewedPartitionThresholdInBytes`配置）；② 对检测到的倾斜分区，自动拆分为多个小分区（拆分后接近正常分区大小）；③ 将拆分后的小分区分发到不同 Executor 并行执行，避免单个 Task 处理超大分区导致超时 / OO M，无需手动写加盐等倾斜处理逻辑。

如何验证 AQE 是否生效？（实操层面）

① 查看 Spark UI：进入「SQL」标签→找到对应查询→查看「Adaptive Execution」字段，若显示「Enabled」则生效；

② 验证小分区合并：开启 AQE 后执行小数据量任务，查看 Shuffle 分区数是否从默认 200 个合并为更少（比如 10 个）；

③ 验证动态 Join 策略：故意让广播表超过阈值（如 1G），开启 AQE 后任务不会 OOM，Spark UI 中可看到 Join 策略从 Broadcast Join 自动切换为 SortMerge Join；

④ 查看日志：Driver 日志中搜索「AdaptiveSparkPlan」，若有「Applying adaptive optimization」日志，说明 AQE 已触发。

#### 如何手动解决数据倾斜？

1. 业务上排查，过滤去除无关数据，比如null的字段

2. 对全局加盐，给key增加一个随机后缀将其分成一定份，然后做聚合操作，然后再拆分出原有的key进行全局聚合

3. 将小表直接广播

4. 轻度shuffle（数据量小于100G），调整shuffle的分区数来打散数据

5. spark3可以直接开启AQE

业务过滤 > 开启AQE/调整分区数 > 广播小表 > 全局加盐 > 极端场景兜底

#### Spark 资源调优（executor 参数配置）

1. excutor配置

excutor进程数量

excutor内存

excutor核数

从节点维度，

单个excutor 内存 配置:

节点内存*0.7/可运行excutor数量

单个excutor CPU 配置:

节点cpu*0.7/可运行excutor数量

一般：2c4g、4c8g

从任务维度配置：

总cpu核数 = excutor数量 * excutor CPU核数 = 决定任务最大并行数

总内存 = excutor数量 * excutor内存 = 决定任务能处理的数据量

shuffle分区数 = 总cpu核数* 2-3

如果任务oom怎么排查、解决

一般都是excutor内存小了或者shuffle过大

#### 如何做分区裁剪？

1. 根据业务需要显式指定分区，不要对分区key使用函数

2. spark3默认开启了动态分区裁剪，会在任务运行时解析推导出隐式的分区条件做裁剪

#### 动态分区裁剪DPP条件

1. 开启动态分区裁剪配置，spark3默认开启的

2. 需要一个大表关联小表

3. where条件分区对于in或者=，><的优化的效果稍微弱一些

动态分区裁剪底层就是在关联表的时候，先把维度表的日期查出来去重，然后用事实表去in查询这些日期，从而裁剪掉部分日期的查询

#### 如何处理小文件

1. 优先在写入端使用repartition进行合并小文件

2. 在查询端使用/*+repartition(n)*/ 或者/*+ COALESCE(n) */ 合并小文件（仅紧急时使用）一般n取总数量大小/256M

3. 使用定时任务定期批量合并历史的小文件，如使用hive alter table命令

注意：

REPARTITION会将原先的分区数据全部取出来重新洗牌，将触发 Shuffle，COALESCE不触发，小数据量优先用COALESCE,COALESCE本身只能对现有的分区做合并，只能减少分区，不能增加；

### spark算子

1. 分为 Transformation 转换算子和 Action 动作算子

Transformation 又分为宽算子（有shuffle的）和窄算子（没有shuffle的）

宽： groupByKey ， orderBy ，join 大表，repartition

窄：map、filter，join广播表

action算子：

collect 、 count 、take、foreach、saveAsTextFile、reduce

#### 1. groupByKey 和 reduceByKey 区别？

- `groupByKey`：**先 Shuffle，后聚合**
- `reduceByKey`：**先本地聚合，再 Shuffle**

**一般使用reduceByKey ，因为groupby他是直接把数据往下游reducer发，网络shuffle是比较大的**

**而reduceByKey的化是会先做预聚合，这个期间已经聚合了很多数据然后才往下游发**

#### 3. repartition 和 coalesce 区别？

- `coalesce`：**默认不 Shuffle，只能减少分区**
- `repartition`：**一定 Shuffle，可增可减 （底层就是调用**`coalesce`函数，指定shuffle=true**）**
