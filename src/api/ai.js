import request from './request'
import axios from 'axios'


export function getUserInfo() {
  return axios.get('http://192.168.3.105:9002/aiContorller/upload');
}