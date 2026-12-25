-- Moving water for the sea tiles. Each function draws one frame:
--   c  the canvas: pixel, rect, disc, line, random. (0, 0) is the spec's origin.
--   t  the time, from 0 up to (not including) 1
--   i  the frame number, from 0
--   set  the settings of the function, from water.json
-- Both effects start and end with almost nothing, so the game can put them anywhere.

local fx = {}

local function easeOut(t) return 1 - (1 - t) * (1 - t) end
local function round(n) return math.floor(n + 0.5) end

-- One wave: a low arc that grows, drifts down, and opens in the middle until it is gone.
local function wave(c, x, y, width, bend, life)
  if life <= 0 or life >= 1 then return end
  local half = math.max(1, round(width / 2 * easeOut(math.min(1, life * 1.8))))
  local gap = life > 0.55 and (life - 0.55) / 0.45 * half * 1.05 or -1
  local high = life > 0.15 and life < 0.75
  for dx = -half, half do
    if math.abs(dx) > gap then
      local py = round(y + (dx / half) ^ 2 * bend * math.min(1, half / 4))
      local thick = high and math.abs(dx) <= half * 0.6
      if high and math.abs(dx) < half then c.pixel(x + dx, py + (thick and 2 or 1), "W") end
      if thick then c.pixel(x + dx, py + 1, "v") end
      c.pixel(x + dx, py, high and "a" or "v")
      -- Foam on the crest, more on the left: the light comes from the top left.
      if high and dx <= half * 0.3 and dx >= -half * 0.6 then c.pixel(x + dx, py, "f") end
    end
  end
end

-- Ripple: a wave, and a smaller one that follows it.
function fx.ripple(c, t, i, set)
  local own = t * 0.97 + 0.06
  wave(c, -2, round(-3 + own * set.drift), set.width, set.bend, own * 1.25)
  wave(c, 4, round(2 + own * set.drift), set.width * 0.6, set.bend * 0.7, (own - 0.2) * 1.25)
end

-- Glint: the sun flashes on the water in a few places, one after the other.
function fx.glint(c, t, i, set)
  for k = 1, set.count do
    local angle = k * 2.4 + c.random(-0.4, 0.4)
    local reach = set.spread * math.sqrt((k - 0.5) / set.count)
    local x, y = round(math.cos(angle) * reach), round(math.sin(angle) * reach * 0.7)
    local own = (t + 0.12) * 1.55 - (k - 1) / (set.count - 1) * 0.64
    if own > 0 and own < 1 then
      local arm = round(set.size * (k % 2 == 1 and 1 or 0.6) * math.sin(own * math.pi))
      if arm > 0 then
        c.line(x - arm, y, x + arm, y, "a")
        c.line(x, y - arm, x, y + arm, "a")
      end
      if arm > 1 then
        c.line(x - 1, y, x + 1, y, "f")
        c.line(x, y - 1, x, y + 1, "f")
      end
      c.pixel(x, y, arm > 0 and "f" or "a")
    end
  end
end

return fx
