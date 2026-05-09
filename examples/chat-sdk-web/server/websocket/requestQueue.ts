/**
 * 请求队列管理器
 * 用于串行处理 TTS 请求，保证音频顺序
 */
export class RequestQueue {
  private queue: string[] = [];
  private isProcessing: boolean = false;
  private onProcess: (text: string) => void;
  
  constructor(onProcess: (text: string) => void) {
    this.onProcess = onProcess;
  }
  
  /**
   * 添加请求到队列
   */
  enqueue(text: string): void {
    this.queue.push(text);
    this.processNext();
  }
  
  /**
   * 处理下一个请求
   */
  private processNext(): void {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }
    
    this.isProcessing = true;
    const text = this.queue.shift()!;
    this.onProcess(text);
  }
  
  /**
   * 标记当前请求完成
   */
  markComplete(): void {
    this.isProcessing = false;
    this.processNext();
  }
  
  /**
   * 清空队列
   */
  clear(): void {
    this.queue = [];
    this.isProcessing = false;
  }
  
  /**
   * 获取队列长度
   */
  get length(): number {
    return this.queue.length;
  }
}
