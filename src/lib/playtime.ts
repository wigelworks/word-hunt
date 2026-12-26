/**
 * Screen time: the parents set a limit in minutes (0 = none) in "זְמַן מָסָךְ", behind their code. The clock runs
 * only while a child's screen is showing (not the parents' screens, not when the app is in the background). At the
 * limit the owl goes to sleep and the game stops, also after a reload, until the next day (the time fills up again
 * at midnight) or until a parent wakes it. Kept on this device only.
 */
import { useEffect, useState } from 'react'

const LIMIT_KEY = 'wordhunt.play.limit'
const USED_KEY = 'wordhunt.play.used'
const DAY_KEY = 'wordhunt.play.day'

export const CHOICES = [0, 10, 15, 20, 30, 45, 60]

export const limit = () => Number(localStorage.getItem(LIMIT_KEY) ?? 0) || 0
/** Today on this device's clock, e.g. "2026-12-25". */
const today = () => new Date().toLocaleDateString('sv')
/** A new day starts the time again. True when it did. */
function newDay(): boolean {
  if (localStorage.getItem(DAY_KEY) === today()) return false
  const was = localStorage.getItem(DAY_KEY)
  localStorage.setItem(DAY_KEY, today())
  if (was === null) return false
  localStorage.setItem(USED_KEY, '0')
  return true
}
export const used = () => {
  newDay()
  return Number(localStorage.getItem(USED_KEY) ?? 0) || 0
}
export const asleep = () => limit() > 0 && used() >= limit() * 60
/** Whole minutes left, rounded up; 0 when asleep or with no limit. */
export const minutesLeft = () => (limit() > 0 ? Math.max(0, Math.ceil((limit() * 60 - used()) / 60)) : 0)

export function setLimit(minutes: number) {
  localStorage.setItem(LIMIT_KEY, String(minutes))
  changed()
}
/** Starts the clock again from zero: the owl wakes up. */
export function wake() {
  localStorage.setItem(USED_KEY, '0')
  changed()
}

const listeners = new Set<() => void>()
const changed = () => listeners.forEach((f) => f())

/** Whether the owl is asleep; while `running`, counts the seconds the game is on screen. */
export function usePlayClock(running: boolean): boolean {
  const [sleeping, setSleeping] = useState(asleep)
  useEffect(() => {
    // Asleep at midnight with the app open: wake up then (the counting clock does not run on parents' screens).
    const midnight = setInterval(() => newDay() && changed(), 30_000)
    const check = () => setSleeping(asleep())
    listeners.add(check)
    check()
    return () => {
      listeners.delete(check)
      clearInterval(midnight)
    }
  }, [])
  useEffect(() => {
    if (!running) return
    const tick = setInterval(() => {
      if (newDay()) changed()
      if (document.visibilityState !== 'visible' || limit() === 0 || asleep()) return
      localStorage.setItem(USED_KEY, String(used() + 1))
      if (asleep()) changed()
    }, 1000)
    return () => clearInterval(tick)
  }, [running])
  return sleeping
}
