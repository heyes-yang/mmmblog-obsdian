---
tags: [大数据, Flink, 流计算, 实时数仓]
category: 技术理论
status: 已完成
---

## Flink 理论

### 简介

Flink是分布式的流批一体式计算引擎。可以实现**流批**一体。内置checkpoint机制保证有状态，有成熟的容错机制，一般用在实时数仓

### 特点

1. 流批一体 steaming and batch

2. 分布式、高性能、高可用（HA）

3. 准确性，保证精确一次语义

### OLTP事务型处理

业务系统，记录业务的发生过程，实时的增删改查

数据库一般是关系型数据库，不同的业务保存在不同的系统的事务数据库中，数据孤岛不互通

### OLAP分析型处理

当事务型数据达到海量的级别，我们想去用数据来进行一定的分析，我们就需要把OLTP产生的数据汇聚到一起做统一的分析，需要根据业务需求把对应的数据迁移清洗存储到数仓中（ETL），做统一的OLAP分析，做报表、决策的

业务数据 - ETL - 数仓 - 即席分析、普通查询

### 原来的Hbase数仓方案

用 [[HBase理论|HBase]] 实时读写更新，每天定时 [[Kafka]] 同步到 Hive-HDFS，使用 Impala 查，MapReduce/[[spark理论|Spark]] 做分析（详见 [[大数据组件对比]] 中各组件对比）。

问题：1.架构复杂，流转过程要保证高可用，数据在多套系统中，运维成本高

2.时效性低，离线同步时长较长

3.数据会更新，数据会延迟到达，导致原有的数据再次更新，要再次分析

### Flink应用场景

1. 实时ETL：实时消费数据，提供多通道、sql灵活的加工能力，对流式数据清洗聚合处理

2. 实时报表：实时采集加工流式数据存储、实时监控业务指标

3. 实时监控预警分析，及时发现问题

4. 在线系统，实时计算各类数据指标，并利用结果实时调整在线系统的策略，比如内容投放、智能推送，推荐系统

### Flink核心组成

1. 客户端部署层

支持本地、yarn集群、云部署三种模式

2. core层

运行时处理，在core上分两套api，分别对应流和批。

3. API层：流式：DataStream 批式：DataSet

4. 应用层

CEP负责事件处理，Table写sql的框架，机器学习、图计算

在核心组成前后分别由source和sink端

source ——> Flink (transformation) -----> sink

### Flink处理模型

![](https://cdn.nlark.com/yuque/0/2026/png/12392358/1778409174231-49f29c21-a698-4ca2-b71f-35e339dafe34.png)

有界流（批数据）：从一个时间起始、一个时间结束

无界流（流数据）：从一个时间起始，源源不断流入，没有结束时间

有状态（checkpoint）的流式处理：在处理过程中可以保存处理状态，一个任务经过算子输出给下一个算子子任务，会将状态保存下来（内存-磁盘-外部系统），每个算子都会保存状态（checkpoint）

### 流式引擎技术选型

1. 流数据要做状态管理：不选storm，storm不支持状态管理

2. 消息投递要保证at least once或者excatly-once语义 ，不选storm

3. 小型独立项目低延迟可以用storm

4. 已经有spark，实时需求不大，用sparkstreaming

5. 其他情况选flink就对了

### Flink架构

1. **Job Manager (master)** ，主节点，用来调度任务、协调检查点、失败恢复，接收jar和jobgraph

2. **Task Manager（work）**，从jobmanager接收任务，并部署启动任务。向resoucemanager（yarn）注册资源信息，包含多个slot，占用固定资源干活。每个taskmanger是一个jvm进程

3. **Resource manager**：资源管理器，负责管理flink的资源单元slot

4. **dispatcher** ：分发器，提供rest http接口提交任务，还会启动webUI提供作业信息
一个任务会拆分成多个子任务

**slot**：flink运行的最小单元 任务槽（本质是一个线程），槽位共享：一个任务槽可以运行多个算子，这些算子可能是同一个作业下的不同子任务.  用于做内存隔离

**一般cpu有几个核就设置几个槽，从而避免cpu的强竞争**

### 安装部署
##### standalone模式
基本环境
1、jdk1.8 2、集群节点ssh免密登录
2、下载flink版本[flink下载](https://flink.apache.org/zh/downloads/)
解压到节点下，tar -zxvf flink.xxx
打开conf目录，配置
```
flink-conf.yml  
	rpc地址：master机器地址 port 6123
	taskmanger.numberOfTaskSolts: 1   -- 每个tm下的槽数量
	parallelism.default: 默认并行度
```

```
	masters：修改集群master节点
	works：增加哪些机器是从节点
	zoo.cfg  配置zk地址
```
3、把包发到其他work节点
启动：
```
./bin/start-cluster.sh
停止 ./bin/stop-cluster.sh
jps
ps -ef|grep java
ip:8081打开web页面

```

把java flink程序打jar包package，通过flink webui的页面提交任务。配置入口类、并行度、参数、savepoint路径。
##### 命令提交
1、把jar放到某个下目录下
```
flink run -p 4 -d -c com.example.Main ./jars/my-job.jar

yarn模式：
./bin/flink run -m yarn-cluster -p 4 -d -c com.example.Main ./my-job.jar

# 停止
bin目录下：./flink cancel jobid


./bin/flink run \
  --target yarn-per-job \                 # 运行模式：YARN per-job 模式
  --detached \                            # 后台运行，不阻塞终端
  --parallelism 4 \                       # 默认并行度
  --jobmanager yarn-cluster \             # 指定 JobManager 为 YARN 集群（可选，与 target 类似）
  --yarnname "MyFlinkJob" \               # YARN 中显示的 Application 名称
  --yarnqueue default \                   # YARN 队列名称
  --yarnslots 2 \                         # 每个 TaskManager 的 slot 数
  --yarncontainer 2048 \                  # TaskManager 容器内存（MB）
  --yarnjobmanager 1024 \                 # JobManager 容器内存（MB）
  -yD taskmanager.numberOfTaskSlots=2 \   # 通过 -yD 传递动态参数
  -D state.checkpoints.dir=hdfs:///flink/checkpoints \   # 检查点目录
  -D execution.checkpointing.interval=60000 \            # 检查点间隔（毫秒）
  -D execution.checkpointing.mode=EXACTLY_ONCE \         # 检查点语义
  -D restart-strategy=fixed-delay \                      # 重启策略
  -D restart-strategy.fixed-delay.attempts=3 \           # 重启次数
  -D restart-strategy.fixed-delay.delay=10s \            # 重启间隔
  -s hdfs:///flink/savepoints/savepoint-xxx \            # 从保存点恢复
  -c com.example.YourFlinkJob \                          # 主类
  /path/to/your-flink-job.jar \                          # 作业 JAR 包
  --your-own-arg1 value1 \                               # 传递给作业的自定义参数
  --your-own-arg2 value2
```



### 常用算子
#### 转换算子

1. flatMap 输入一个数据，输出任意

2. map 输入一个数据，输出一个

3. groupby 批处理的分组聚合 keyby 流处理的分组聚合

#### 行动算子


### 时间

1. EventTime 事件时间：业务数据真正产生的时间
2. IngestionTime 摄入时间 flink收到数据的时间
3. ProcessingTime 处理时间：flink真正处理数据的时间

数据可能会延迟更新到最终状态



窗口：把一段时间的数据放在一起计算

### Flink窗口


**滑动窗口** SlidingProcessingTimeWindows：窗口大小会重叠，比如每隔1s统计前5s数据
```
stream
    .keyBy(...)
    .window(SlidingProcessingTimeWindows.of(Time.seconds(10), Time.seconds(5)))
    .reduce(...);
```

**滚动窗口** TumblingProcessingTimeWindows ： 窗口大小 = 滚动间隔 比如每隔5秒统计前5秒的数据
```
stream
    .keyBy(...)
    .window(TumblingEventTimeWindows.of(Time.seconds(5)))
    .sum(...);
```
countWindows: 根据数量滑动或者滚动窗口
```
stream
    .keyBy(...)
    .process(new KeyedProcessFunction<Integer, T, R>() {
        private ListState<T> buffer;
        // 自己控制每收到5条输出一次，并清理状态
    });
```

**会话窗口** ：指定gap时间内没有操作，则截断窗口

```
stream
    .keyBy(Event::getUserId)
    .window(EventTimeSessionWindows.withDynamicGap(
        new SessionWindowTimeGapExtractor<Event>() {
            @Override
            public long extract(Event event) {
                // 返回此事件对应的会话超时时间（毫秒）
                // 比如根据用户等级设置不同间隙
                return event.getUserLevel() == VIP ? 10 * 60 * 1000L : 5 * 60 * 1000L;
            }
        }
    ))
    .reduce(...);
```

### Watermark水位线（水印）机制

设定可以容忍的乱序时间n秒，只要水位线时间（当前来的最大时间-容忍乱序时间）超过窗口结束时间，我就开始计算。

watermark 就是一个时间，他是enventTime减掉一个延迟时间得到的
（水印时间 = 事件时间 - 延迟时长）
当持有watermark到达当前的窗口时间末尾的数据到达时 才会计算当前窗口。（但是还是按enventTime的时间被分配到指定的窗口，只是按watermark的时间确定窗口的执行）
	假设事件时间 数据进来（从右往左）    间隙时间是3s  时间窗口是5s
	eventTime = 9 7 8 5 6 4 3 2 1
	watermark = 6 4 5 2 4 1 0 0 0 
	我们分时间窗口 [ 0，5),[5,10)   那么 4321被分配到0-5窗口中，6被分配到5-10窗口中，5被分配到0-5，8被分配到5-10窗口，此时8的watermark是5大于第一个窗口的时间，于是触发第一个窗口的执行。7和9被加入5-10区间。

周期性watermark：每1s一次watermark对比每条数据一个：大数据每个一个watermark是效率不高

对于乱序但是在水位线之前到的，正常进窗口计算。

对于迟到的的处理策略分为：1. 丢弃 2. 允许迟到时间，窗口多等一会  3. 单独捞出来处理补算

作用：

1. flink双流join，两条数据流有时间差，乱序，靠watermark进行对其时间进度。

### 状态

用于保存计算结果或者缓存数据
有状态计算:需要保存中间结果，依赖之前或者之后的事件

分为KeyState、OperatorState，keyState由key Group管理当修改分片数时，可以自动做分片重平衡。由StateBackend保存


**keyedState键控状态**, 绑定到key上，每个分组key有不同的状态。 类型如下
	ValueState：单值状态，update()更新，value()获取
	ListState: 列表状态，add、get
	ReducingState，每次add的时候会调用一个redueFunction
	MapState: map状态


**operatorState算子状态**，绑定到算子任务上，和key无关
	ListState：存储列表，比如kafka的offset
	BroadcastState，广播列表，用于广播状态，比如实时更新风控规则

StateBackend :
	MemoryStateBackend: 存在tm的jvm中，checkpoint存储在jobmanager的jvm中，用于本地测试
	FsStateBackend：存在tm的jvm中，cp存在hdfs中
	RocksDBStateBackend：存在TaskManager本地磁盘（RocksDB嵌入式KV存储），cp存在hdfs，支持增量cp（生产环境用）


### Flink CEP 复杂事件处理

是flink实现复杂时间处理库，处理事件的规则叫模式
	个体模式
	组合模式
	模式组

目标：从有序的事件流中发现高阶的特征
输入：一个或多个简单事件流
处理：识别简单事件流的内在联系，多个符合一定规则的简单事件就是复杂事件
输出：满足规则的复杂事件

模式序列
	严格邻近：所有事件必须严格按顺序出现 .next()
	宽松邻近：允许中间出现不匹配事件 .followedBy()
	非确定性宽松邻近：对于之前匹配过的事件还可以继续匹配 .followedByAny() 

通过pattern方法进行事件流和规则pattern的匹配。使用select、flatSelect进行匹配

#### 使用场景
1、检测使用爆破登录的用户
找出连续登录失败的用户  next  within 3 min

2、检测大量订单交易中的虚假交易（超时未支付），或者发现活跃用户
	活跃用户：.timesOrMore(5) .within(Time.hours(24));
	超时未支付：.followBy允许在创建事件和支付事件之间有其他任意事件（非严格紧邻）
		用一个类型eventType=pay标识支付成功，使用select中检测超时匹配的
		  .select(// 超时处理函数（当 within 窗口结束时仍未匹配到 pay 事件）
		new **PatternTimeoutFunction**<OrderEvent, NoPaymentAlert>() {}

3、检测在快递中滞留很久的、没有签收的包裹
4、风险控制、欺诈识别、非法交易
5、营销广告，跟踪用户的实时行为来指定对应广告的推送，从而提高广告的转化率

#### 开发流程
1. DataSource中的数据转换为DataStream; 做watermark、keyby
2. 定义 Pattern, 并将 DataStream 和 Pattern 组合转换为 PatternStream;
3. PatternStream 经过 select、process 等算子转换为DataStraem;
4. 再次转换的DataStream经过处理后，sink到目标库。

例子：找到5s内，连续登录失败的账号



#### NFA机制
flink CEP在运行时会把逻辑转为一个非确定有限自动机（有向状态图）： nfa graph对象
 

### flink如何保证一次性语义 Exactly-Once

**Exactly-Once 精确一次**：**不丢、不重复、只消费处理一次**
flink内部状态一致使用checkpoint。source算子会在一到多个数据流中定期加入一个相同编号的栅栏barrier的消息，然后这个barrier经过每个算子的时候会触发保存状态并快照持久化RocksDBStateBackend（同一批编号要等都到达才触发->barrier对齐 需要开启`EXACTLY_ONCE`模式才行）。
问题：如果flink把数据写入sink下游，然后flink挂了，那么重启后就可能再写一次sink，导致数据重复：
外部状态一致是通过2pc两阶段提交完成：先开启一个手动事务，进行预提交事务执行，然后返回结果，如果都成功就通知下游提交事务，否则回滚。
kafka的有现成实现直接用，mysql没有实现的需要自己继承TwoPhaseCommitSinkFunction 自己实现

**答案：**

- **Checkpoint 检查点**：定时对算子状态做全局快照，故障可恢复；
- **Barrier 数据栅栏**：切割数据流，对齐分区水位线，保证快照区间数据边界准确；
- **Flink 托管状态**：窗口、聚合、偏移量等状态持久化，重启恢复一致计算状态；
- **端到端事务 Sink**：通过 2PC 两阶段提交、幂等写入，保证输出外部存储不重复不丢失。只开 Checkpoint 只能保证至少一次，**必须配合事务或幂等 Sink 才能实现精确一次**。




### Flink Checkpoint 机制

这是flink的一个快照机制，在任务运行过程中定时的增加快照，实现全局一致性容错

目的就是说我任务崩溃重启了能够从最近的快照点恢复，并且不重复不丢数据。

#### 底层原理

master（jobmanager）节点里有一个cp协调器，会按照一定时间进行checkpoint触发，生成一个唯一id，source端收到指令，会往数据流中加一个栅栏（ Barrier ），就是一条消息（每个并行的队列都加一条一样的），同时会记录消费的偏移量offset，

然后再向下游流动过程中，遇到一些比如join算子，会进行barrier对齐，他会等所有流的栅栏都到齐，异步（ Copy-On-Write ）做一个统一的快照（taskmanager会写chk文件）。然后所有的算子完成快照后会把数据提交给协调器，协调器会把cp的元数据信息 状态存储路径、offset、拓扑结构 存到_metasource文件中。

#### Checkpoint 目录下包含两类文件

一是 **_metadata 元数据文件**，由 JobManager 生成，存储任务拓扑、状态文件索引、Kafka 偏移量等恢复必需的全局信息；

二是 **状态数据文件**，由各个 TaskManager 写入，存储算子在内存中的真实计算状态，如窗口数据、聚合结果、运单状态、去重列表等。任务恢复时，JobManager 先读取 _metadata 获取全局信息，再根据索引加载各个算子的状态数据，从而实现一致性恢复。



### 常用api
1、从文件中读数据
```java
// 流读text
StreamExecutionEnvironment env =StreamExecutionEnvironment.getExecutionEnvironment();
DataStreamSource<String> data = env.readTextFile(inputPath);

// 流读hdfs

 // 使用 readFile 方法, 第二个参数是监控模式, 第三个参数是监控间隔
        // 方法需要一个 FileInputFormat，最简单的就是 TextInputFormat
        DataStream<String> stream = env.readFile(
                new org.apache.flink.api.common.io.TextInputFormat(new Path(hdfsPath)),
                hdfsPath,
                FileProcessingMode.PROCESS_CONTINUOUSLY,  // 设置为持续监控模式
                10000  // 扫描间隔 (毫秒)
        );
        
// 新方法FileSource
 
        FileSource<String> fileSource = FileSource
                // 指定文件格式和路径, TextLineInputFormat 会逐行读取并返回 String
                .forRecordStreamFormat(new TextLineInputFormat(), new Path("hdfs://namenode:8020/path/to/your/directory"))
                //  设置为持续监控模式, 并指定扫描新文件的时间间隔 (例如 10 秒)
                .monitorContinuously(Duration.ofSeconds(10))
                .build();
        // 添加 Source 并指定 WatermarkStrategy (noWatermarks() 表示不生成水印)
        DataStream<String> stream = env.fromSource(fileSource, WatermarkStrategy.noWatermarks(), "HDFS File Source
        
         <!-- Flink 文件系统连接器（新 FileSource 所需） -->
        <dependency>
            <groupId>org.apache.flink</groupId>
            <artifactId>flink-connector-files</artifactId>
            <version>${flink.version}</version>
        </dependency>

// 使用flink sql，定义一张 FileSystem Connector 的表也可以实现。

CREATE TABLE hdfs_source_table (
  `line` STRING
) WITH (
  'connector' = 'filesystem',            -- 指定文件系统连接器
  'path' = 'hdfs://namenode:8020/path/to/your/directory', -- HDFS 路径
  'format' = 'csv',                      -- 文件格式 (可以是 'csv', 'json', 'parquet' 等)
  'source.monitor-interval' = '10s'      -- 持续监控模式, 指定扫描间隔
);




```


2、基于集合读数据
```java
        DataStream<String> stream = env.fromCollection(elements);

```

3、基于自定义数据源
```java
<dependency>
    <groupId>org.apache.flink</groupId>
    <artifactId>flink-connector-kafka</artifactId>
    <version>${flink.version}</version>
</dependency>
<dependency>
    <groupId>org.apache.flink</groupId>
    <artifactId>flink-connector-jdbc</artifactId>
    <version>${flink.version}</version>
</dependency>
<dependency>
    <groupId>org.apache.flink</groupId>
    <artifactId>flink-connector-hive_2.12</artifactId>
    <version>${flink.version}</version>
</dependency>
	
// kafka
Properties props = new Properties();
props.setProperty("bootstrap.servers", "localhost:9092");
props.setProperty("group.id", "flink-group");

DataStream<String> stream = env
    .addSource(new FlinkKafkaConsumer<>("topic", new SimpleStringSchema(), props));
    
    
// 有界流：读取 MySQL 表
DataStream<Row> stream = env
    .createInput(JDBCInputFormat.buildJDBCInputFormat()
        .setDrivername("com.mysql.cj.jdbc.Driver")
        .setDBUrl("jdbc:mysql://localhost:3306/test")
        .setUsername("root")
        .setPassword("123456")
        .setQuery("SELECT id, name FROM user")
        .setRowTypeInfo(RowTypeInfo.of(new Types.INT(), new Types.STRING()))
        .finish());    
        
// 读取 Hive 表作为有界流
HiveCatalog hiveCatalog = new HiveCatalog("myhive", "default", "/path/to/hive-conf");
env.registerCatalog("myhive", hiveCatalog);
env.useCatalog("myhive");
Table table = env.from("SELECT * FROM mytable");
DataStream<Row> stream = env.toDataStream(table);

```