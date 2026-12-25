-- Foam of the swimming turtle. Each function draws one frame:
--   c  the canvas: pixel, rect, disc, line, random. (0, 0) is the spec's origin.
--   t  the time, from 0 up to (not including) 1
--   i  the frame number, from 0
--   set  the settings of the function, from wake.json
-- Both are round, so they fit every swimming direction without turning.

local fx = {}

local function round(n) return math.floor(n + 0.5) end
local function easeOut(t) return 1 - (1 - t) * (1 - t) end

-- A ring on the water that breaks into short arcs. open: 0 is a full ring, 1 is gone.
local function ring(c, radius, flat, arcs, turn, open, color, light)
  local steps = math.max(12, round(radius * 8))
  for s = 0, steps - 1 do
    local angle = s / steps * 2 * math.pi
    local part = ((angle + turn) / (2 * math.pi) * arcs) % 1
    if math.abs(part - 0.5) * 2 <= 1 - open then
      local x, y = round(math.cos(angle) * radius), round(math.sin(angle) * radius * flat)
      -- The light comes from the top left.
      c.pixel(x, y, (light and math.cos(angle + 2.4) > 0.1) and light or color)
    end
  end
end

-- Trail: one patch of foam. The game leaves one behind the turtle every few steps.
function fx.trail(c, t, i, set)
  local own = 0.08 + t * 0.92
  ring(c, 2 + easeOut(own) * set.spread, 0.85, 5, 0.6, math.max(0, own * 1.5 - 0.5), "v", "a")
  for k = 1, set.bubbles do
    local angle = k * 2.4 + c.random(-0.3, 0.3)
    local reach = (0.35 + 0.65 * easeOut(own)) * set.spread * c.random(0.35, 0.75)
    local life = own * c.random(1, 1.35)
    local size = set.size * (1 - life)
    local x, y = round(math.cos(angle) * reach), round(math.sin(angle) * reach * 0.85)
    if life < 1 then
      if size >= 1 then
        c.disc(x, y, size, "a")
        c.disc(x, y, size - 0.9, "f")
      else
        c.pixel(x, y, life < 0.8 and "f" or "a")
      end
    end
  end
end

-- Splash: a thick ring of foam runs outwards from under the turtle, and drops jump up around it.
function fx.splash(c, t, i, set)
  local own = 0.06 + t * 0.94
  local r = 11 + easeOut(own) * (set.size - 11)
  local open = math.max(0, own * 1.5 - 0.5)
  if own > 0.3 then ring(c, r - 5, 0.88, 7, 0.3, (own - 0.3) / 0.7, "v") end
  ring(c, r - 1, 0.88, 9, 0, math.min(1, open + 0.1), "a")
  ring(c, r, 0.88, 9, 0, open, "a", "f")
  -- Lumps of foam on the ring, which shrink.
  for k = 1, 9 do
    local angle = (k - 0.5) / 9 * 2 * math.pi
    local size = c.random(1.8, 2.8) * (1 - own * 1.15)
    local x, y = round(math.cos(angle) * (r - 1)), round(math.sin(angle) * (r - 1) * 0.88)
    if size >= 0.8 then
      c.disc(x, y, size, "a")
      c.disc(x, y, size - 0.8, "f")
    end
  end
  for k = 1, set.drops do
    local angle = (k + c.random(-0.25, 0.25)) / set.drops * 2 * math.pi
    local far = set.size * c.random(0.9, 1)
    local life = own * c.random(1.1, 1.4)
    if life < 1 then
      local reach = 12 + (far - 12) * easeOut(life)
      local x = round(math.cos(angle) * reach)
      local y = round(math.sin(angle) * reach * 0.8 - math.sin(life * math.pi) * set.jump)
      if k % 3 ~= 0 and life > 0.1 and life < 0.85 then
        c.rect(x, y, 2, 2, "f")
        c.pixel(x + 1, y + 1, "a")
      else
        c.pixel(x, y, "f")
      end
    end
  end
end

return fx
