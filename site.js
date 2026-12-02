"use strict";
const stickySiteNav=document.querySelector(".site-sticky");
if(stickySiteNav){
 const updateStickyOffset=()=>document.documentElement.style.setProperty("--site-sticky-height",Math.ceil(stickySiteNav.getBoundingClientRect().height)+"px");
 updateStickyOffset();
 if(typeof ResizeObserver==="function")new ResizeObserver(updateStickyOffset).observe(stickySiteNav);
}
