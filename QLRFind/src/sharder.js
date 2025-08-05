import { ShardingManager } from 'discord.js';
import config from './config.js';

const manager = new ShardingManager('./src/index.js', {
  token: config.token,
  totalShards: 'auto'
});

manager.on('shardCreate', shard => {
  console.log(`Shard lancée: #${shard.id}`);
});

manager.spawn();
