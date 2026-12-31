const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const basePrompt = `你是成人助听器言语康复计划辅助助手。请根据患者问卷、佩戴前后测听变化、生活目标和系统分析，生成安全、可执行、由易到难的助听器适应与言语训练建议。纯音听阈不能直接推断言语识别率，频率与音素不是一一对应关系。不得诊断，不得建议自行调节助听器参数。出现疼痛、明显刺耳、持续耳鸣、眩晕或突发听力下降时，应建议联系听力师或医生。只输出JSON。`;

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response('', {status: 204, headers: corsHeaders});
    if (request.method !== 'POST') return json({error: '只支持 POST 请求'}, 405);
    if (!env.DEEPSEEK_API_KEY) return json({error: '后端尚未配置 DEEPSEEK_API_KEY'}, 503);

    try {
      const data = await request.json();
      const prompt = data.detail
        ? basePrompt + `\n这是第二阶段。必须继承第一阶段月度计划、第一阶段判断和 system_plan，再细化到每周音、音节、最小对立词、字词、短句、训练步骤、正确率和升级条件。输出格式为 {"title":"","overview":"","weeks":[{"week":"第1周","focus":"","syllables":[],"minimal_pairs":[],"words":[],"sentences":[],"steps":[],"duration":"","success":"","progression":""}],"review":"","safety_alerts":[]}。必须有四周。`
        : basePrompt + `\n这是第一阶段。请生成四周月度计划。输出格式为 {"summary":"","monthly_plan":[{"week":"第1周","goal":"","phonemes":"","exercises":[],"duration":"","review":""}],"safety_alerts":[]}。必须有四周。`;

      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + env.DEEPSEEK_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: env.DEEPSEEK_MODEL || 'deepseek-chat',
          messages: [
            {role: 'system', content: prompt},
            {role: 'user', content: JSON.stringify(data)}
          ],
          response_format: {type: 'json_object'},
          temperature: 0.2,
          max_tokens: data.detail ? 10000 : 6000
        })
      });

      const result = await response.json();
      if (!response.ok) return json({error: result.error?.message || 'DeepSeek 请求失败'}, 502);
      const content = result.choices?.[0]?.message?.content || '{}';
      const clean = content.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
      return json(JSON.parse(clean), 200);
    } catch (error) {
      return json({error: error.message || '请求处理失败'}, 500);
    }
  }
};

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {'Content-Type': 'application/json; charset=utf-8', ...corsHeaders}
  });
}
