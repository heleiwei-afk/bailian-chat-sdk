#!/bin/bash
#
# Bailian Chat SDK 交付包打包脚本
# 用法：bash pack.sh
# 输出：bailian-chat-sdk.zip
#

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
OUTPUT_DIR="$SCRIPT_DIR"
PACK_DIR="$OUTPUT_DIR/bailian-chat-sdk"
ZIP_FILE="$OUTPUT_DIR/bailian-chat-sdk.zip"

echo "========================================="
echo "  Bailian Chat SDK 交付包打包"
echo "========================================="

# 清理旧的打包目录
rm -rf "$PACK_DIR" "$ZIP_FILE"
mkdir -p "$PACK_DIR"

echo ""
echo "[1/6] 复制 @bailian/api SDK..."
mkdir -p "$PACK_DIR/packages/bailian-js"
cp -r "$ROOT_DIR/packages/bailian-js/dist" "$PACK_DIR/packages/bailian-js/"
cp "$ROOT_DIR/packages/bailian-js/package.json" "$PACK_DIR/packages/bailian-js/"

echo "[2/6] 复制 @bailian/chat-sdk..."
mkdir -p "$PACK_DIR/packages/chat-sdk"
cp -r "$ROOT_DIR/packages/chat-sdk/dist" "$PACK_DIR/packages/chat-sdk/"
cp "$ROOT_DIR/packages/chat-sdk/package.json" "$PACK_DIR/packages/chat-sdk/"

echo "[3/6] 复制后端服务..."
mkdir -p "$PACK_DIR/server/api" "$PACK_DIR/server/utils" "$PACK_DIR/server/websocket"
cp "$ROOT_DIR/examples/chat-sdk-web/server/index.ts" "$PACK_DIR/server/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/config.ts" "$PACK_DIR/server/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/tsconfig.json" "$PACK_DIR/server/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/api/upload.ts" "$PACK_DIR/server/api/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/utils/oss.ts" "$PACK_DIR/server/utils/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/websocket/qwenAsrProxy.ts" "$PACK_DIR/server/websocket/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/websocket/ttsProxy.ts" "$PACK_DIR/server/websocket/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/websocket/doubaoProtocol.ts" "$PACK_DIR/server/websocket/"
cp "$ROOT_DIR/examples/chat-sdk-web/server/websocket/requestQueue.ts" "$PACK_DIR/server/websocket/"

echo "[4/6] 复制 Vue 集成组件..."
mkdir -p "$PACK_DIR/vue-integration"
cp "$ROOT_DIR/apps/vue-app/src/components/ChatWidget.vue" "$PACK_DIR/vue-integration/"
cp "$ROOT_DIR/apps/vue-app/src/components/ReactChatBridge.tsx" "$PACK_DIR/vue-integration/"

echo "[5/6] 复制文档和配置..."
cp "$SCRIPT_DIR/INTEGRATION.md" "$PACK_DIR/"
cp "$SCRIPT_DIR/.env.example" "$PACK_DIR/"

echo "[6/6] 打包为 zip..."
cd "$OUTPUT_DIR"
zip -r "$ZIP_FILE" "bailian-chat-sdk/" -x "*.DS_Store"

# 清理临时目录
rm -rf "$PACK_DIR"

echo ""
echo "========================================="
echo "  打包完成！"
echo "========================================="
echo ""
echo "  输出文件：$ZIP_FILE"
echo "  文件大小：$(du -h "$ZIP_FILE" | cut -f1)"
echo ""
echo "  交付包内容："
echo "  ├── packages/"
echo "  │   ├── bailian-js/     @bailian/api SDK"
echo "  │   └── chat-sdk/       @bailian/chat-sdk UI 组件"
echo "  ├── server/             后端 WebSocket 代理服务"
echo "  ├── vue-integration/    Vue 集成组件"
echo "  ├── .env.example        环境变量示例"
echo "  └── INTEGRATION.md      集成文档"
echo ""
echo "========================================="
