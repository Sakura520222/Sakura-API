# Sakura-API 对接 io.net

Sakura-API 从渠道配置读取上游地址及凭据。选择适配渠道后，按 io.net 的接口要求填写地址，添加可用模型，再用网关令牌请求 Sakura-API 的模型转发接口。

集群管理仍通过 io.net 管理 API 完成。已有的集群改名调用使用 `PUT /v1/io-cloud/clusters/{clusterId}/update-name`。将 `clusterId` 替换为你管理的集群 ID，并按服务方接口文档提供凭据及请求体。

[网关模型接口](openapi/relay.json)
