---
tags: [大数据, HBase, NoSQL, 分布式存储]
category: 技术理论
status: 已完成
---

## HBase 理论

### HBase 简介

HBase 是一个面向列簇的分布式实时读写的非关系型数据库，比较适合大数据量的秒级查询。它是存算分离的架构，底层用 HDFS 存储，用 ZooKeeper 做分布式协同。常与 [[ES]] 配合使用（ES 做 HBase 的二级索引）。

特点：
- 单表比较大，可以上十亿、百亿行
- 具有稀疏性，对于 null 的数据不占用空间

---

### 优点

1. **容量大**：单表可以容纳百亿行、百万列，适合 PB 级海量数据存储。

2. **高并发写入**：支持高并发随机写入，写入性能优异，适合日志、监控、时序等海量写入场景。

3. **自动分区与横向扩展**：Region 支持自动分裂，集群可通过增加 RegionServer 轻松横向扩展到上千台节点，吞吐量随节点数线性增长。

4. **强一致性**：HBase 是强一致性系统（CP），读写保证强一致，数据写入后立即可见。

5. **面向列簇**：对于只需要查询单独列的场景可以大量节约 IO 开销；具备稀疏性，null 数据不占物理空间；可以动态增加列，无需预先定义全部列。

6. **多版本**：每个列的数据可以存储多个版本（通过 Timestamp 区分），支持数据历史回溯。

7. **存算分离**：依赖 HDFS 作为底层存储，计算层（RegionServer）和存储层（HDFS）可以独立扩容，资源利用更灵活。

8. **高可用性**：
   - HMaster 主备切换（通过 ZooKeeper 协调）
   - RegionServer 宕机后自动迁移 Region
   - WAL 日志保证数据不丢失

9. **与 Hadoop 生态无缝集成**：天然与 HDFS、Hive、[[spark理论|Spark]]、MapReduce、Flume、[[Kafka]]、[[Flink理论|Flink]] 等组件集成，适合作为大数据生态中的存储层。

10. **BloomFilter 支持**：内置布隆过滤器，在随机读场景下快速跳过不包含目标数据的文件，大幅减少磁盘 IO。

11. **数据压缩**：支持 Snappy、LZO、GZIP 等多种压缩算法，可有效减少存储空间占用（通常可压缩 50%~80%）。

12. **两级缓存机制**：
    - **MemStore**（写缓存）：内存中排序后顺序写入磁盘
    - **BlockCache**（读缓存）：缓存热点数据，提升读性能

### 缺点

1. **不支持 SQL**：不支持标准 SQL，不支持 JOIN、聚合查询等复杂操作，需要自行在应用层处理。
2. **查询方式单一**：只能通过 RowKey 精确查询或范围查询，无法灵活按列查询，不适用于复杂查询场景。
3. **RowKey 设计门槛高**：RowKey 的设计直接影响查询性能和热点问题，一旦设计不合理，后续改造成本极高。
4. **列簇数量受限**：官方推荐列簇数不超过 3 个，限制了数据模型设计的灵活性。
5. **仅支持字符串类型**：所有数据类型都是字符串，需要在应用层做序列化/反序列化。
6. **HMaster 单点问题**：虽然通过 ZooKeeper 实现主备切换，但切换期间仍存在短暂不可用。
7. **延迟相对较高**：底层依赖 HDFS，相比 Redis 等内存型数据库，读写延迟较高，不适合毫秒级低延迟场景。
8. **标记删除不立即释放空间**：删除操作仅标记墓碑（Tombstone），需要等待 Major Compact 才能真正清理数据，期间空间不会释放。
9. **Major Compact 消耗大**：大合并会消耗大量 IO 和 CPU 资源，影响集群读写性能。
10. **内存消耗高**：RegionServer 需要大量内存来维持 MemStore 和 BlockCache，对硬件要求较高。
11. **不支持跨行事务**：仅支持单行事务级别的事务保证，不支持跨行、跨表的事务。
12. **运维复杂度高**：需要同时维护 HDFS、ZooKeeper、HBase 三套分布式系统，运维成本较高。
13. **小数据量不占优势**：对于 PB 级以下的小数据量场景，HBase 无法发挥其海量数据处理的优势，反而引入不必要的复杂度。

### 特性

- 数据类型只有字符串
- 不支持 JOIN
- 更新后仍然保留历史版本
- 默认按 RowKey 字典序排序

---

### 架构组件

**组件**：HMaster、RegionServer、ZooKeeper、HDFS

RegionServer 里包含 **HLog** 和 **表 Region**，Region 里包含 **StoreFile**（底层是 HDFS 里的 HFile 文件）和 **MemStore**（写缓存）。

#### HMaster

管理 RegionServer 节点（主备 2 个节点）：
- 接受客户端的 DDL 操作
- 监控 RegionServer 的状态
- 为 RegionServer 分配 Region（表）
- 将表结构信息、表和 RegionServer 的关系存到 ZooKeeper 上
- 当 Master 下线会重新选举
- 当 RegionServer 下线时将 Region 转移到其他 RegionServer

#### ZooKeeper

做高可用的协调者：
- 维护 Master 主备节点的切换
- 处理所有 DML/DQL 的请求
- 告知客户端数据的位置，客户端再二次查找
- 管理 Region 的地址等元数据信息
- 当主备切换时不会丢数据

#### RegionServer

数据的管理者：
- 包含多个 Region
- 处理客户端表的 IO 请求
- 每个 RegionServer 有一个 HLog
- 一个 RegionServer 大概可以管理 1000 个表

#### Region

- 一个 HRegion 对应一张表
- 一般一个列簇对应一个 Store
- Store 包括 1 个 MemStore（基于内存 128M）和 n 个 StoreFile
- 数据先往 MemStore 写，满了会写入成 1 个 StoreFile
- StoreFile 对应 1 个 HFile，后续会写入 HDFS
- 当一个 Region 数据过多（10G）时会对其切分，将数据等分两个 Region，会先分到其他没有 Region 的节点

**Region** 是分布式存储的最小单元，对应的是表，所有数据都以 RowKey 字典序存储。

> 按字典序是为了保证查询可以二分查询，时间复杂度低。但是每次数据先写入 MemStore，按 RowKey 顺序，然后落到 StoreFile，每次落地的是不同的 StoreFile 文件，后续存到 HDFS，那么在总体看并不是有序，所以后续会离线做合并成更大的文件。

#### Store

- 包括 1 个 MemStore（基于内存 128M）、n 个 StoreFile
- 当写入数据时，会先写入 HLog 和 MemStore，当 MemStore 写满 128M 会刷到 StoreFile

#### MemStore

写缓存，数据先有序地放在缓存中，然后定时写入 HFile。

#### StoreFile

- 按照一定的格式存储数据
- 底部 tail 会存数据、索引的位置
- 真实数据放在 HDFS
- 短期会产生很多小文件，后续会合并
- 当 StoreFile 超过 10G 会拆分

#### HLog

- 一个 RegionServer 对应一个 HLog
- 存储日志，当数据丢失时可以根据日志恢复
- 数据存在 HDFS
- 当数据增删改时会记录数据对应的元数据信息、日志序列号

#### WAL（Write-Ahead-Log）

做操作前，数据先写入 Log 文件，再写入 MemStore，最后写入 HFile。

---

### 数据模型

在 HDFS 上按 `hbase/data/namespace/表名/region/列簇` 组织。

**namespace（命名空间）**：就是库的概念，默认有两个预定义的：`default`、`hbase`。不同部门可以划分不同库。

**Region（表）**：往 HBase 写入数据时，字段可以动态、按需指定。每行数据按 RowKey 和 Column 组成，数据是按照 RowKey 字典顺序排列的。

**RowKey**：
- HBase 只能按照 RowKey 精确或范围查询
- 设计的时候越小越好
- 默认按 RowKey 字典序排序存放

**ColumnFamily（列簇）**：
- 包含多个列，类似多个列的分组
- 每个列簇可以单独设置版本、压缩
- 功能相近的列放一个列簇
- 相同列簇的列存放在一起的 Store 中
- 修改数据不会影响其他列簇
- **列簇数不要超过 3 个**

**Column（列）**：一个列簇中包含多个列，而且**每行数据的列可以不同（列簇是相同的）**。使用时用 `列簇:列` 来指定。

**Timestamp（时间戳）**：版本 64 位 long，默认当前系统时间，每个存储单元（Cell）可以存多个版本，默认数据按时间逆序排序，查询默认查最新的数据。数据失效的方式：设置保留的版本数或 TTL。

**Cell（单元格）**：唯一确定的单元 `{RowKey, ColumnFamily: ColumnQualifier, TimeStamp}`。

**四维结构**：RowKey、列簇、列、版本。

---

### 说说 HBase

HBase 是一个面向列的分布式 NoSQL 数据库，一般适用于大数据、高并发的场景。

1. **计算和存储分离**：HBase 采用计算和存储分离的设计，持久化的存储使用 HDFS，适合计算和存储分别扩容。但是对于数据量小的情况，HBase 不能发挥优势。

2. **RowKey 设计与查询方式**：HBase 是用 RowKey 的范围来做的分区，设计 RowKey 时要保证其均匀分布到所有 Region 上，避免热点。并且一般都是使用 RowKey 去查询，所以 RowKey 的设计需要带上要查询的字段，但 RowKey 也不能太长。在业务上考虑使用 HBase 的时候要想清楚查询模式。

3. **WAL 机制**：写前日志的方式来做持久化，保证数据不丢失。

4. **数据结构**：HBase 基于 `<rowkey, <列族 col family <列, 值, 版本>>>` 这样的结构。一个列族是一个 HFile 文件，所以说 HBase 是面向列族的数据库。列族数据不宜过多，一般不超过 3 个，列可以动态设置。HBase 会根据 RowKey 范围分布在不同的 Region 上做分区。

**适用场景**：高并发写入，海量数据的点查或者范围查询。

**不适用场景**：复杂的查询（如 JOIN、聚合等）。

---

### Q&A

#### HBase 中 hbase-env.sh 是做什么的？

配置 Java 环境变量，是否依赖 ZooKeeper 集群等。

#### HBase 中 hbase-site.xml 是做什么的？

主要是做一些配置，比如 ZooKeeper 的地址端口，HBase 存放数据源的 HDFS 地址、HBase 的运行模式等。

如果使用 CDH，可以在 Cloudera Manager 里做页面化的配置，无需手动处理这些文件。

这个文件是从 `hbase-default.xml` 生成的，在 `hbase-site.xml` 配置的内容会覆盖 `hbase-default.xml` 文件里对应的内容。

---

### HBase 如何设计 RowKey？

#### 原则

1. 所有的查询都能使用 RowKey。
2. 长度不要太长，不然会影响查询效率。
3. **最重要的**：要保证 RowKey 均匀分布在分区 Region 上，防止数据倾斜。比如利用手机号尾数的随机性，将手机号逆转，保证 RowKey 前缀的随机，还可以使用 Hash 散列的方式。

   ```text
   md5(key) % 100 将其打到 100 个 Region 上
   ```

4. 保证唯一性。
5. 列簇不能特别多，一般不超过 3 个。列簇名要短，一般一个字符，减少冗余数据。

HBase 只有根据 RowKey 查询才快。

#### RowKey 设计示例

1. **通话记录表**：`主叫手机号_呼叫时间戳`

2. **京东订单**：`会员号码_时间戳`（其他查询先根据查询条件通过 [[ES]] 搜索到会员号码，然后去 HBase 查）

3. **微博**：

   **人员表（user）**：RowKey：会员号（uid），列簇：`info`，列：相关信息

   **关注表（follow）**：RowKey：`会员号_我关注的人id`，列簇：`f`，列：关注时间

   - 查我关注谁：
     ```text
     scan 'follow', {STARTROW => '10001_', ENDROW => '10002_'}
     ```

   - 查我关注的人的微博：
     1. 查 follow 表得到我所关注人的 id
     2. 去 weibo 表查每个用户的最新微博
     3. 应用层合并排序返回

   **粉丝表（fans）**：RowKey：`被关注人id_粉丝id`

   ```text
   scan 'fans', {STARTROW => '20002_', ENDROW => '20003_'}
   ```

   查询 20002 用户的所有粉丝。

   **发帖表（weibo）**：RowKey：`会员id反转_时间戳反转（Long.MAX_VALUE - System.currentTimeMillis()）`，用最大 long 值减去时间戳，从而保证逆序。

   - 根据人查微博：
     ```text
     scan 'weibo', {STARTROW => '10001_rev_', ENDROW => '10001_rea_'}
     ```

---

### HBase 如何做预分区？

HBase 虽然提供自动分区功能，但它是在 **Region 过大达到 10G 会做一次切割**，这个过程会调用 HDFS 重新把数据重新计算 Hash，资源消耗很恐怖，**所以一般提前想好数据量，手动做好预分区**，减少这种过程。

**手动预分区：**

```text
create 'staff1', 'info', 'partition1', SPLITS => ['01', '02', '03', '04', ..., '99']
```

---

### HBase 如何用列查询？

首先不推荐用列查询，一般都是用 RowKey 去查。HBase 最好是根据 RowKey 去查询，批量查询通过 `scan startkey endkey` 去查。所以如果有基于列查询的需求，要注意业务方面是不是能砍掉。以下是两个方案，其中方法二是不错的：

1. **使用列值过滤器**：效率很低。
2. **采用 ES 作为 HBase 的二级索引**：把需要查询的列和 RowKey 存到 ES 中，先通过列在 ES 查询到 RowKey，然后再通过 RowKey 去 HBase 查询，可以有效提高查询效率。

---

### HBase 是列式数据库吗？

这个问题多有博客讨论，起因是官网中用 `column-oriented`（面向列）来描述 HBase。

首先，列数据库和行数据库的根本区别是**如何存储数据**：
- **列数据库**：把某个 record 的不同 column 存储在不同的 file 中。
- **行数据库**：把同一个 record 的数据逐行地存放在 file 中。

HBase 的数据结构是这样的：`<[row key, column family: column key], value, version>`

HBase 把不同的列簇放在不同的文件 HFile 中，而每一列数据在 HFile 中是按照 key-value 的方式存储的。对于列簇一样的数据，其所有列的数据是存放在一起的。从这个角度看，HBase 中的列和列式数据库的 column 是有差异的，而列簇更像是 column 的概念，因此可以称之为**列簇数据库**。官方并不推荐列族数量过多，一般最多写 1-3 个。

**HBase 存储格式**：每个 RowKey 可以认为是一个目录，目录下按照文件分为多个列族，每个文件里按照 `<column, value>` 形式存储数据。

---

### 说说 HBase 的架构及原理？

**HBase Client**：提供操作接口，维护元数据缓存。

**HMaster** 是 HBase 集群的主节点，负责整个集群的管理工作，主要工作职责如下：
- **分配 Region**：启动的时候分配 Region 到具体的 RegionServer。
- **负载均衡**：一方面负责将用户的数据均衡地分布在各个 RegionServer 上，防止 RegionServer 数据倾斜过载；另一方面负责将用户的请求均衡地分布在各个 RegionServer 上，防止 RegionServer 请求过热。
- **维护数据**：发现失效的 Region，并将失效的 Region 分配到正常的 RegionServer 上；在 RegionServer 失效时，协调对应的 HLog 进行任务的拆分。

**RegionServer** 是直接对接用户的读写请求，是真正的干活的节点。

**HFile**：HFile 和 StoreFile 是同一个文件，只不过站在 HDFS 的角度称这个文件为 HFile，站在 HBase 的角度称这个文件为 StoreFile。

**HLog**：负责记录数据的操作日志，当 HBase 出现故障时可以进行日志重放、故障恢复。例如磁盘掉电导致 MemStore 中的数据没有持久化存储到 StoreFile，可以通过 HLog 日志重放来恢复数据。

---

### 为什么要把 WAL 加载到 MemStore 中，再刷写成 HFile？

WAL（Write-Ahead-Log）预写日志是 HBase 的 RegionServer 在处理数据插入和删除过程中用来记录操作内容的一种日志。每次 Put、Delete 等一条记录时，首先将其数据写入到 RegionServer 对应的 HLog 文件中。WAL 是保存在 HDFS 上的，数据到达 Region 时先写入 WAL，然后被加载到 MemStore 中。保证数据的持久化，宕机后可以通过 WAL 恢复数据。

从写入流程可以看出，数据进入 HFile 之前就已经被持久化到 WAL 了，而 WAL 在 HDFS 上，MemStore 在内存中，增加 MemStore 并不能提高写入性能，为什么还要从 WAL 加载到 MemStore 中，再刷写成 HFile？

1. 数据需要顺序写入，但 HDFS 是不支持对数据进行修改的。
2. WAL 的持久化为了保证数据的安全性，是无序的。
3. MemStore 在内存中维持数据按照 RowKey 顺序排列，从而顺序写入磁盘。

所以 MemStore 的意义在于 **保证数据是按字典排好序的**，而不是做一个缓存提高写入效率。

---

### HBase 的读流程

1. HBase Client 从 ZooKeeper 的 meta 拿到 Region 地址。
2. 请求数据所在的 RegionServer，获取所需要的数据。
3. Region 首先在 **MemStore** 中查找，若命中则返回。
4. 如果在 MemStore 中找不到，找 **BlockCache**。
5. 如果还是没有，则通过 **BloomFilter** 判断数据是否可能存在。
6. 如果可能存在，则在 StoreFile 中扫描并将结果返回客户端。

#### BloomFilter（布隆过滤器）

基于二进制数组 + n 个不同的哈希函数。存数据的时候先将数据用几个函数哈希，将对应角标的值改为 1。判断一个数据也相同哈希后，检查对应角标如果有一个为 0 就一定不存在，否则可能存在（不同数据可能哈希冲突）。

- **判断该行一定不存在**：直接返回空，不用查磁盘。
- **判断可能存在**：才去遍历 StoreFile（HFile 磁盘文件）。

#### Region 的寻址

HBase Client 请求 RegionServer 获取需要访问的元数据，查询出目标数据位于哪个 RegionServer 中的哪个 Region 中。并将该 table 的 Region 信息以及 meta 表的位置信息缓存在客户端的 meta cache，方便下次访问。

**0.96 版本之前**：
- ZooKeeper 中存放 `_root_` 表的地址
- `_root_` 表中存放 `.meta.` 表的索引
- meta 表存放表 Region 的索引

**0.96 版本之后**：把 root 表移除，将 meta 直接放入 ZooKeeper 中。

> 原因：最初设计三层索引，是考虑元数据 meta 数据量会很多，后来发现元数据量没有那么多，完全不需要三次索引，提高了寻址的性能。

---

### HBase 写流程

1. 客户端 -> ZooKeeper（meta）-> RegionServer
2. 先写入 **HLog**（HDFS 里的某个 block）
3. 再写入 **MemStore**
4. 当 MemStore 满 128M（会新建一个 Mem），满的 Mem 会进行刷盘写成一个 **StoreFile** 文件，存放到 HDFS
5. 在 StoreFile 多的时候会进行合并，分为 Minor Compaction 和 Major Compaction（小合并、大合并）：
   - **小合并**：把多个 128M 的文件合并成比如 1G
   - **大合并**：整体所有文件的合并，可能一周才一次

---

### HBase 的删除

1. 要先 `disable`，然后 `drop`。
2. 通过 HBase 删除并不会立刻删除数据，只是标记成删除状态（打墓碑标记），所以很快。后面 Major Compact 才会真正删除。

---

### 执行命令

| 命令 | 说明 |
|------|------|
| `create` | 创建表 |
| `put` | 写数据 |
| `get` | 查数据 |
| `flush '表名'` | 手动刷盘 |
| `scan '表'` | 查看表数据 |
| `scan '表', {columns => '列簇'}` | 扫描指定列簇 |

---

### HBase 刷盘流程

#### 触发时机

1. MemStore 达到阈值 128M（`hbase.hregion.memstore.flush.size`）
2. 达到 RegionServer 的内存阈值
3. 定时时长到达时间
4. WAL 数量大于一定阈值
5. 数据更新频率达到阈值
6. 单个 Store 默认创建 4 个 MemStore 就会堵塞式地进行刷盘，再新建新的 MemStore
7. 手动 `flush` 刷新

刷写操作最后会检查 StoreFile 是否超过指定阈值（16），如果超过会主动合并或拆分。

#### 版本差异

**HBase 1.1 之前**：Region 级别刷写，如果刷写某个 MemStore，其 Region 中其他的 MemStore 也会刷。

**HBase 2.x 之后**，有刷写策略：
1. 第一个策略和之前一样（全部刷写）
2. 第二个：刷写大于阈值（`max(128/3, 16)`）的 MemStore
3. 第三个：做分类，更精细化的管理

---

### HBase Compact（合并）

将 StoreFile（HFile）合并成大的文件，优化文件查询速度，优化 HDFS 小文件问题。

**流程**：首先根据一定的策略筛选出合适的候选文件 -> 拉取文件 -> 创建临时文件 -> 写入日志 -> 将临时文件设置到 Region 目录 -> 将待合并的文件删除 -> 合并后检测是否满足切分操作。

#### 分类

| 类型 | 说明 |
|------|------|
| **Minor Compaction** | 合并相邻的小文件，并删除 TTL 数据 |
| **Major Compaction** | 全局合并，将所有 StoreFile 合并成一个，删除 delete 标记、修改标记的数据、TTL 数据（线上会关闭，改为脚本定时在低峰期手动合并） |

#### 时机

1. 刷盘后
2. 定时
3. 手动触发

合并以 Store 为单位，刷盘时可能 Region 都会刷盘，导致 Region 的 Store 都会合并。

---

### HBase Split（切分）

将一个大的 Region 切分成两个 Region，通过 balance 机制尽可能均衡到不同 RegionServer 上。

#### 切分原因

1. Region 太大，数据分布不均匀，可能会产生热点 Region，把 RegionServer 资源耗光。
2. 合并时需要大量内存，Region 太大性能损耗严重。

#### 切分时机

每次合并后会触发切分，Store 达到阈值（10G）就切分。

- **老版本**：超阈值 10G。
- **新版本**：超过变化的阈值就切分，变化阈值：256M、2G、7G、10G（提前切分，避免文件到 9G 难受）。

#### 切分策略

1. **找中间点**：相对等分，先遍历 Region 找到最大 Store 和最大的 HFile，找到中间的 RowKey 作为切分点。
2. **开启切分事务**：三阶段提交（准备、执行、回滚）。
   - 先创建两个子 Region
   - 将 Region 状态改为 SPLIT
   - 父 Region 关闭数据写入
   - 进行数据刷写到磁盘
   - 创建 `.split` 文件
   - 创建两个子文件夹保存子 Region 信息，引用子 Region
   - 复制子目录到 HDFS
   - 告诉 meta，父 Region 下线，两个子 Region 上线

过程中出现失败就回滚，通过一个 journal 日志回滚。

#### 优化

**预分区**：提前规划好 Region 数量，手动做预分区，避免自动切分带来的性能开销。

---

### HBase 优化

1. **列簇名尽量短**：每个数据都会存列簇名，所以用一个字符可以有效节约存储空间。
2. **RowKey 尽量短**：RowKey 是每条数据都会存储的冗余信息，过长的 RowKey 会显著增加存储开销。
3. **预分区**：提前规划好 Region 数量，避免自动切分带来的性能开销。
4. **RowKey 散列设计**：使用 Hash 或反转等方式保证 RowKey 均匀分布，避免热点问题。
5. **合理设置列簇数**：不要超过 3 个，功能相近的列放在同一列簇。
6. **关闭 Major Compaction**：线上通常关闭自动 Major Compaction，改为脚本定时在低峰期手动合并，避免影响读写性能。
7. **合理设置 MemStore 大小**：根据业务写入量调整 MemStore 阈值，避免频繁刷盘。
8. **使用 BloomFilter**：启用 BloomFilter 可以大幅减少不必要的磁盘 IO，提升读性能。

---

### 结合 ES + HBase 二级索引

HBase 的查询能力单一（仅支持 RowKey 查询），而 [[ES]] 擅长全文搜索和复杂查询。（详见 [[大数据组件对比]] 中的 HBase 与 ES 对比）

**方案**：将需要查询的列和对应的 RowKey 存入 ES，先通过 ES 的复杂查询找到 RowKey，再通过 RowKey 去 HBase 查询完整数据。

**优点**：既利用了 HBase 的高并发写入和海量存储能力，又利用 ES 补足了 HBase 查询能力弱的短板。类似架构在 [[面试稿子]] 的操作日志场景中也有体现。
