import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  try {
    const payload = await req.json()
    
    // 💡 針對 New Chat Transcript 的解析邏輯
    // tawk.to 的 transcript payload 結構中，s1 通常在 chat.requester 或是 chat.source
    const userId = payload.chat?.source?.s1 || payload.requester?.s1;
    const messages = payload.messages || [];
    
    // 找出最後一條來自 agent (定制師) 的消息內容
    const lastAgentMsg = [...messages].reverse().find(m => m.sender?.type === 'agent');

    if (userId && lastAgentMsg) {
      const supabaseUrl = "https://akwijjdwvktlfatekrun.supabase.co/rest/v1/messages"
      const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

      await fetch(supabaseUrl, {
        method: 'POST',
        headers: {
          'apikey': serviceRoleKey!,
          'Authorization': `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          receiver_id: userId,
          type: 'support',
          title: '定制師 Joey 有新回覆',
          content: lastAgentMsg.text || "您的旅行方案已有更新，點擊查看"
        })
      })
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } })
  } catch (error) {
    return new Response(error.message, { status: 500 })
  }
})