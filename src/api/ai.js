import request from './request'
import axios from 'axios'


export function getUserInfo() {
  return axios.get('/user/info');
}