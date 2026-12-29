/**
 * @Author : Caven Chen
 */

import Util from './Util'

/**
 * Dom Utils
 * some code reference leaflet
 * https://github.com/Leaflet/Leaflet/tree/master/src/core
 */
class DomUtil {
  /**
   * Resolves a DOM element by ID or returns the supplied element.
   * @param id Application identifier.
   * @returns The matching DOM element or null.
   */
  static get(id: string) {
    return typeof id === 'string' ? document.getElementById(id) : id
  }

  /**
   * Returns the value for a certain style attribute on an element.
   * @param el Target DOM element.
   * @param style Rendering options.
   * @returns The computed CSS value, if available.
   */
  static getStyle(el: HTMLElement | SVGElement, style: string) {
    let value = el.style.getPropertyValue(style)

    if ((!value || value === 'auto') && document.defaultView) {
      let css = document.defaultView.getComputedStyle(el, null)
      value = css?.getPropertyValue(style) || ''
    }
    return value === 'auto' ? null : value
  }

  /**
   * Creates an HTML element with `tagName`, sets its class to `className`, and optionally appends it to `container` element.
   * @param tagName Tag name.
   * @param className Class name.
   * @param container Host element.
   * @returns El.
   */
  static create<T extends keyof HTMLElementTagNameMap>(
    tagName: T,
    className: string,
    container: Element | null = null
  ) {
    let el = document.createElement(tagName)
    el.className = className || ''
    if (container) {
      container.appendChild(el)
    }
    return el
  }

  /**
   * Removes the dom util.
   * @param el Target DOM element.
   */
  static remove(el: HTMLElement | SVGElement): void {
    let parent = el.parentNode
    if (parent) {
      parent.removeChild(el)
    }
  }

  /**
   * Removes all of `el`'s children elements from `el`.
   * @param el Target DOM element.
   */
  static empty(el: HTMLElement | SVGElement): void {
    while (el.firstChild) {
      el.removeChild(el.firstChild)
    }
  }

  /**
   * Returns `true` if the element's class attribute contains `name`.
   * @param el Target DOM element.
   * @param name Lookup key.
   * @returns Whether the condition is satisfied.
   */
  static hasClass(el: HTMLElement | SVGElement, name: string): boolean {
    if (el.classList !== undefined) {
      return el.classList.contains(name)
    }
    let className = this.getClass(el)
    return (
      className.length > 0 &&
      new RegExp('(^|\\s)' + name + '(\\s|$)').test(className)
    )
  }

  /**
   * Adds class for DomUtil.
   * @param el Target DOM element.
   * @param name Lookup key.
   */
  static addClass(el: HTMLElement | SVGElement, name: string): void {
    if (el.classList !== undefined) {
      let classes = Util.splitWords(name)
      for (let i = 0, len = classes.length; i < len; i++) {
        el.classList.add(classes[i])
      }
    } else if (!this.hasClass(el, name)) {
      let className = this.getClass(el)
      this.setClass(el, (className ? className + ' ' : '') + name)
    }
  }

  /**
   * Removes class for DomUtil.
   * @param el Target DOM element.
   * @param name Lookup key.
   */
  static removeClass(el: HTMLElement | SVGElement, name: string): void {
    if (el.classList !== undefined) {
      el.classList.remove(name)
    } else {
      this.setClass(
        el,
        Util.trim(
          (' ' + this.getClass(el) + ' ').replace(' ' + name + ' ', ' ')
        )
      )
    }
  }

  /**
   * Sets the element's class.
   * @param el Target DOM element.
   * @param name Lookup key.
   */
  static setClass(el: HTMLElement | SVGElement, name: string): void {
    if (typeof el.className === 'string') {
      el.setAttribute('class', name)
    } else {
      // in case of SVG element
      el.className.baseVal = name
    }
  }

  /**
   * Retrieves class for DomUtil.
   * @param el Target DOM element.
   * @returns The current CSS class names.
   */
  static getClass(el: HTMLElement | SVGElement) {
    // Check if the element is an SVGElementInstance and use the correspondingElement instead
    // (Required for linked SVG elements in IE11.)

    return typeof el.className === 'string'
      ? el.className
      : el.className.baseVal
  }

  /**
   * Creates svg.
   * @param width Width.
   * @param height Height.
   * @param path Path descriptor.
   * @param container Host element.
   * @returns Svg.
   */
  static createSvg(
    width: number,
    height: number,
    path: any,
    container: HTMLElement
  ) {
    let svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg:svg')
    svg.setAttribute('class', 'svg-path')
    svg.setAttribute('width', String(width))
    svg.setAttribute('height', String(height))
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    let pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    pathEl.setAttribute('d', path)
    svg.appendChild(pathEl)
    if (container) {
      container.appendChild(svg)
    }
    return svg
  }

  /**
   * Parses string to Dom.
   * @param domStr Dom str.
   * @param withWrapper With wrapper.
   * @param className Class name.
   * @returns The parsed nodes or their containing element.
   */
  static parseDom(domStr: string, withWrapper: boolean, className: string) {
    withWrapper = withWrapper ?? false
    let el = document.createElement('div')
    el.className = className || ''
    el.innerHTML = domStr
    return withWrapper ? el : el.childNodes
  }

  /**
   * Enter full screen.
   * @param el Target DOM element.
   */
  static enterFullscreen(el: HTMLElement): void {
    if (!el) {
      return
    }
    if (el.requestFullscreen) {
      el.requestFullscreen()
    } else if (el.msRequestFullscreen) {
      el.msRequestFullscreen()
    } else if (el.mozRequestFullScreen) {
      el.mozRequestFullScreen()
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen()
    }
  }

  /**
   * Exit full screen.
   */
  static exitFullscreen(): void {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen()
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    }
  }

  /**
   * Creates video.
   * @param url Resource URL.
   * @param className Class name.
   * @param container Host element.
   * @returns Video el.
   */
  static createVideo(
    url: string,
    className: string,
    container: Element | null = null
  ) {
    let videoEl = this.create('video', className, container)
    let map4 = this.create('source', '', videoEl)
    map4.setAttribute('src', url)
    map4.setAttribute('type', 'video/map4')
    let mov = this.create('source', '', videoEl)
    mov.setAttribute('src', url)
    mov.setAttribute('type', 'video/quicktime')
    return videoEl
  }
}

export default DomUtil
