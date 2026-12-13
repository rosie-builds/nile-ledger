'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('nile',{request:(action,data={})=>ipcRenderer.invoke('nile:request',action,data)});
