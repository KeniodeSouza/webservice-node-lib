import { Injectable } from "@nestjs/common";
import * as CryptoJS from 'crypto-js';
import { LogService } from "./log.service";

@Injectable()
export class CriptoUtil {

    constructor(private logService: LogService) {}

    /**
     * Encrypt any value
     * @param {*} value
     * @param {string} password
     * @return {string}
     */
    public encrypt(value: any, password: any): string {
        if (password.match(/[^\x00-\x7F]/)) {
            console.warn('CryptoJSAES: Your passphrase contains non ASCII characters - This is not supported. Hash your passphrase with MD5 or similar hashes to prevent those issues')
        }
        
        const encrypted = CryptoJS.AES.encrypt(JSON.stringify(value), password, { format: this }).toString()
        return btoa(encrypted);
    }
    
    /**
     * Decrypt a previously encrypted value
     * @param {string} jsonStr
     * @param {string} password
     * @return {*}
     */
    public decrypt(jsonStr: any, password: any): any {
        jsonStr = this.isJSON(jsonStr) ? jsonStr : atob(jsonStr);
  
        if (password.match(/[^\x00-\x7F]/)) {
            console.warn('CryptoJSAES: Your passphrase contains non ASCII characters - This is not supported. Hash your passphrase with MD5 or similar hashes to prevent those issues')
        }
        return JSON.parse(CryptoJS.AES.decrypt(jsonStr, password, { format: this }).toString(CryptoJS.enc.Utf8))
    }
    
    /**
     * Stringify cryptojs data
     * @param {Object} cipherParams
     * @return {string}
     */
    public stringify(cipherParams: any): string {
        var j: any = { a: cipherParams.ciphertext.toString(CryptoJS.enc.Base64) }

        if (cipherParams.iv) j.b = cipherParams.iv.toString()
        if (cipherParams.salt) j.c = cipherParams.salt.toString()
        return JSON.stringify(j).replace(/\s/g, '')
    }
    
    /**
     * Parse cryptojs data
     * @param {string} jsonStr
     * @return {*}
     */
    public parse(jsonStr: any): any {
        jsonStr = this.isJSON(jsonStr) ? jsonStr : atob(jsonStr);
    
        var j = JSON.parse(jsonStr)
        var cipherParams: any = CryptoJS.lib.CipherParams.create({ ciphertext: CryptoJS.enc.Base64.parse(j.a) })
        if (j.b) cipherParams.iv = CryptoJS.enc.Hex.parse(j.b)
        if (j.c) cipherParams.salt = CryptoJS.enc.Hex.parse(j.c)
        return cipherParams
    }

    private isJSON(str) {
        if(str == null) return false;
        if ( /^\s*$/.test(str) ) return false;

        str = str.replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g, '@');
        str = str.replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, ']');
        str = str.replace(/(?:^|:|,)(?:\s*\[)+/g, '');
        return (/^[\],:{}\s]*$/).test(str);
    }
}
